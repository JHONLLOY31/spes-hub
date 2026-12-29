// Second set of views: shell with profile chip, attendance by day, profile, settings, notifications, approvals.
Object.assign(SPES.View, {
  SUN: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  MOON: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/></svg>',
  CAM: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 011 1v9a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  LOCK: '<svg class="ic lockic" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 018 0v3"/></svg>',
  // Admin only: the answer key for every learning game.
  keyGate(has, mode, wait, m) {
    const f = (name, label, min) => `<label for="k_${name}">${label}</label><input id="k_${name}" type="password" name="${name}" required ${min ? 'minlength="6"' : ''} autocomplete="new-password">`;
    let title, note, form;
    if (!has) { title = 'Set the answer key password'; note = 'Only people who know this password can open the answer key. Choose one and share it only with authorized staff.'; form = `<form data-form="keyset">${f('pw', 'New password', 1)}${f('pw2', 'Repeat the password', 1)}<button class="btn">Save and open</button></form>`; }
    else if (mode === 'forgot') { title = 'Reset the password'; note = 'Confirm it is you with your administrator account password, then choose a new answer key password.'; form = `<form data-form="keyreset">${f('acct', 'Your administrator account password')}${f('pw', 'New answer key password', 1)}${f('pw2', 'Repeat the new password', 1)}<button class="btn">Reset and open</button></form><p class="muted"><button type="button" class="link" data-act="keymode" data-v="">Back</button></p>`; }
    else { title = 'Enter the answer key password'; note = 'The answer key is protected. It locks again when you leave this page, log out, or stay idle.'; form = `<form data-form="keyunlock">${f('pw', 'Password')}<button class="btn">Unlock</button></form><p class="muted"><button type="button" class="link" data-act="keymode" data-v="forgot">Forgot the password?</button></p>`; }
    return `<h1>Game answers</h1>${this.msg(m)}<div class="card keygate"><div class="mic">${this.LOCK}</div><h2>${title}</h2><p class="muted">${note}</p>${wait ? `<p class="msg">Too many wrong tries. Try again in ${wait} minute(s).</p>` : form}</div>`;
  },
  answers(G, m, mode, keyData) {
    const e = s => this.esc(s);
    const titles = (keyData && keyData.titles) || G.TITLES;
    const K = (keyData && keyData.kinds) || G.KINDS || {};
    const Q = (keyData && keyData.questions) || {};
    const kindOf = i => i === 13 ? 'color' : (K[i] || 'mc');
    const names = { mc: 'Multiple choice', type: 'Type the answer', memory: 'Memory match', search: 'Word search', color: 'Color match' };
    const marks = items => `<div class="ansans">${items.map(x => `<mark>${e(x)}</mark>`).join(' ')}</div>`;
    const body = (i, items) => {
      const k = kindOf(i);
      if (k === 'color') return '<li class="ansitem"><b>Color match</b> shows a color word printed in a different ink color. The correct answer is always the <mark>ink color</mark>, never the word. The rounds are random every time the room opens.</li>';
      if (k === 'memory') return `<li class="ansitem"><b>Match the pairs.</b> Each of these 10 symbols appears twice on the board:${marks(items)}</li>`;
      if (k === 'search') return `<li class="ansitem"><b>Words hidden in the grid</b>${marks(items)}</li>`;
      if (k === 'type') return items.map((q, n) => `<li class="ansitem"><b>${n + 1}. ${e(q.q)}</b> <span class="muted">${e(q.prompt || '')}</span><div class="ansans">Answer: <mark>${e(q.ans)}</mark></div></li>`).join('');
      return items.map((q, n) => `<li class="ansitem"><b>${n + 1}. ${e(q.q)}</b><ul class="ansopts">${q.o.map((o, x) => `<li class="${x === q.a ? 'right' : ''}">${e(o)}${x === q.a ? ' &#10003;' : ''}</li>`).join('')}</ul></li>`).join('');
    };
    return `<h1>Game answers</h1>${this.msg(m)}<div class="keybar"><span class="tag ok">Unlocked (Server-Verified)</span><button class="btn alt" data-act="keylock">Lock now</button><button class="btn alt" data-act="keymode" data-v="${mode === 'change' ? '' : 'change'}">Change password</button></div>
      ${mode === 'change' ? `<form class="card" data-form="keychange" style="max-width:480px"><h3>Change the answer key password</h3><label for="k_cur">Current password</label><input id="k_cur" type="password" name="cur" required autocomplete="off"><label for="k_pw">New password</label><input id="k_pw" type="password" name="pw" required minlength="6" autocomplete="new-password"><label for="k_pw2">Repeat the new password</label><input id="k_pw2" type="password" name="pw2" required minlength="6" autocomplete="new-password"><button class="btn">Save new password</button></form>` : ''}
      <p class="muted">The answer key for every learning game (loaded securely from the server only while unlocked). Correct answers are highlighted.</p>
      <label for="ansSearch">Search questions and answers</label><input id="ansSearch" type="search" placeholder="Type a word, for example printer" autocomplete="off">
      ${titles.map((t, i) => `<details class="card ansroom"><summary><b>Room ${i + 1} · ${e(t)}</b><span class="tag">${names[kindOf(i)]}</span></summary><ul class="anslist">${body(i, Q[i] || [])}</ul></details>`).join('')}`;
  },
  lockTile(w) { const early = w.state === 'early'; return `<div class="lockbox">${this.LOCK}<b>${early ? 'Opens at ' + w.opensAt : 'Closed for today'}</b><small>${early ? 'Come back then to send your photo.' : 'This slot is no longer open.'}</small></div>`; },
  noteLive(u) { return u.note && Date.now() - new Date(u.note.at).getTime() < 864e5 ? u.note : null; },
  frameOf(u, cls = '') { const b = u.avBorder || (cls === 'xl' ? 'gold' : 'none'); return { yellow: 'gold', black: 'champion', white: 'champion', double: 'champion', glow: 'pulse', dashed: 'checker' }[b] || b; },
  // Profile photo with an optional game-style frame (yellow / black / white).
  av(u, cls = '') {
    const fr = this.frameOf(u, cls), k = `av ${cls} ${fr === 'none' ? 'plain' : ''}`;
    const inner = u.avatar ? `<img class="${k}" src="${u.avatar}" alt="">` : `<span class="${k}">${this.esc((u.name || '?')[0].toUpperCase())}</span>`;
    return fr === 'none' ? inner : `<span class="frame fr-${fr} ${cls}">${inner}</span>`;
  },
  TRASH: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5"/></svg>',
  deleteModal(t) {
    return `<div class="modal" role="dialog" aria-modal="true"><div class="mbox"><div class="mic bad">${this.TRASH}</div><h2>Are you sure you want to delete it?</h2>
      <p class="muted">This permanently deletes <b>${this.esc(t.name)}</b>${t.spesId ? ' (' + this.esc(t.spesId) + ')' : ''} and all of their attendance, journal and game records. This cannot be undone.</p>
      <div class="row" style="justify-content:center"><button class="btn alt" data-act="canceldel">Cancel</button><button class="btn bad" data-act="confirmdel">Yes, delete</button></div></div></div>`;
  },
  declineModal(t) {
    return `<div class="modal" role="dialog" aria-modal="true"><div class="mbox"><div class="mic bad">${this.icon('approvals')}</div><h2>Are you sure you want to decline?</h2>
      <p class="muted"><b>${this.esc(t.name)}</b> (@${this.esc(t.username)}) will be moved to the <b>Declined</b> list and won't be able to log in. If they contact you later, you can still approve them or return them to pending—and they can also try another Google account.</p>
      <div class="row" style="justify-content:center"><button class="btn alt" data-act="canceldecline">Cancel</button><button class="btn bad" data-act="confirmdecline">Yes, decline</button></div></div></div>`;
  },

  liveClock() {
    const now = new Date();
    const time = new Intl.DateTimeFormat('en-PH', { timeZone: 'Asia/Manila', hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true }).format(now);
    const date = new Intl.DateTimeFormat('en-PH', { timeZone: 'Asia/Manila', weekday: 'short', month: 'short', day: 'numeric' }).format(now);
    return `<div class="live-clock" title="Philippine Standard Time (Asia/Manila)"><span class="clk-dot" aria-hidden="true"></span><b class="clk-time" data-clk-time>${time}</b><span class="clk-date" data-clk-date>${date}</span></div>`;
  },

  NAV_GROUPS: {
    beneficiary: [
      ['', ['dashboard']],
      ['Daily Work', ['attendance', 'journal', 'calendar']],
      ['Community & Learning', ['messages', 'games', 'board', 'badges']],
      ['Account', ['notifs', 'profile', 'settings']]
    ],
    admin: [
      ['', ['dashboard']],
      ['Management', ['approvals', 'review', 'qrscan', 'journals', 'admin']],
      ['Communication', ['messages', 'announce', 'feedback', 'calendar']],
      ['Reports & Account', ['board', 'notifs', 'profile', 'settings']]
    ],
    head: [
      ['', ['dashboard']],
      ['Reports & Oversight', ['analytics', 'personal', 'accounts', 'journals', 'board', 'answers']],
      ['Workspace', ['calendar', 'notifs', 'profile', 'settings']]
    ]
  },

  topBar(user, tab, bd = {}) {
    const T = k => SPES.I18n.t(k), role = { beneficiary: 'Beneficiary', head: 'Office Head', admin: 'Administrator' }[user.role];
    const dark = (user.settings || {}).theme === 'dark';
    const bugBtn = user.role !== 'admin' ? `<button type="button" class="bug-pill" data-act="openbug" title="Report a bug or issue to the Administrator">🐛 <span>Report bug</span></button>` : '';
    const menuSvg = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>';
    return `<header class="topbar">
      <div class="tb-left">
        <button type="button" class="tb-menu" data-act="toggleside" aria-label="Toggle navigation menu">${menuSvg}</button>
        <div class="tb-title"><b>${this.esc(T(tab || 'dashboard'))}</b></div>
      </div>
      <div class="tb-right">
        ${this.liveClock()}
        ${bugBtn}
        <button type="button" class="tb-icon-btn" data-act="tab" data-t="notifs" title="Notifications" aria-label="Notifications">
          ${this.icon('notifs')}${bd.notifs ? `<em class="tb-dot">${bd.notifs > 99 ? '99+' : bd.notifs}</em>` : ''}
        </button>
        <button class="theme-toggle theme-switch ${dark ? 'is-dark' : 'is-light'}" data-act="theme" data-v="${dark ? 'light' : 'dark'}" title="Switch to ${dark ? 'light' : 'dark'} mode">
          <span class="theme-icon">${dark ? this.SUN : this.MOON}</span><span class="th-lbl">${dark ? 'Light' : 'Dark'}</span><span class="theme-track"><i></i></span>
        </button>
        <button type="button" class="tb-user" data-act="tab" data-t="profile" title="Open profile">
          ${this.av(user)}
          <span class="tb-uinfo"><b>${this.esc(user.name)}</b><small>${role}</small></span>
        </button>
      </div>
    </header>`;
  },

  shell(user, tabs, tab, body, bd = {}, sideState = {}) {
    const T = k => SPES.I18n.t(k), role = { beneficiary: 'SPES Beneficiary', head: 'Office Head', admin: 'Administrator' }[user.role];
    const groups = this.NAV_GROUPS[user.role] || [['', tabs]];
    const navHtml = groups.map(([label, keys]) => {
      const valid = keys.filter(k => tabs.includes(k));
      if (!valid.length) return '';
      return `${label ? `<div class="nav-sec">${this.esc(label)}</div>` : ''}${valid.map(k => `<button class="${k === tab ? 'on' : ''}" data-act="tab" data-t="${k}" title="${this.esc(T(k))}">${this.icon(k)}<span>${T(k)}</span>${bd[k] ? `<em class="nb">${bd[k]}</em>` : ''}</button>`).join('')}`;
    }).join('');
    const cls = `layout${sideState.collapsed ? ' side-mini' : ''}${sideState.mobileOpen ? ' side-open' : ''}`;
    return `<div class="${cls}">
      <div class="side-backdrop" data-act="closeside" aria-hidden="true"></div>
      <aside class="side">
        <div class="brand">
          <img src="img/logo.png" alt="SPES logo">
          <div class="brand-txt"><span>SPES<i>Hub</i></span><small>Learn · Earn · Grow</small></div>
          <button type="button" class="side-close" data-act="closeside" aria-label="Close menu">✕</button>
        </div>
        <nav>${navHtml}</nav>
        <div class="me">
          <div class="who">${this.av(user)}<div><b>${this.esc(user.name)}</b><small>${role}</small></div></div>
          <button class="out" data-act="askout" title="${T('logout')}">${this.icon('logout')}<span>${T('logout')}</span></button>
        </div>
      </aside>
      <main class="content">
        ${this.topBar(user, tab, bd)}
        <div class="page-wrap">${body}</div>
      </main>
    </div>`;
  },
  bugModal(activeTab = '') {
    const tabMap = {
      attendance: 'Attendance / QR Code',
      qrscan: 'Attendance / QR Code',
      journal: 'Daily Journal',
      journals: 'Daily Journal',
      messages: 'Messages',
      calendar: 'Calendar / Holidays',
      games: 'Learning Games',
      profile: 'Profile / SPES ID Card',
      settings: 'Settings / Notifications',
      notifs: 'Settings / Notifications'
    };
    const pages = [
      'Attendance / QR Code',
      'Daily Journal',
      'Messages',
      'Calendar / Holidays',
      'Learning Games',
      'Profile / SPES ID Card',
      'Settings / Notifications',
      'Login / Sign Up / Password',
      'Other'
    ];
    const defPage = tabMap[activeTab] || 'Other';
    const quickChips = [
      'Page is slow or freezing',
      'Button not responding',
      'UI overlap on mobile',
      'Photo upload failed',
      'QR / Attendance issue'
    ];
    return `<div class="modal bug-modal-layer" id="bugModalLayer" role="dialog" aria-modal="true"><div class="mbox bug-mbox">
      <div class="bug-hd">
        <div class="bug-hd-ic">🐛</div>
        <div>
          <h2 style="margin:0;font-size:1.1rem">Report a Bug</h2>
          <p class="muted" style="margin:.1rem 0 0;font-size:.78rem">Fast direct report to the Administrator</p>
        </div>
        <button type="button" class="x-btn" data-act="closebug" aria-label="Close">✕</button>
      </div>
      <form data-form="bugreport" style="text-align:left">
        <label style="margin-top:.35rem">Where did it happen?</label>
        <select name="page" required>
          ${pages.map(p => `<option${p === defPage ? ' selected' : ''}>${p}</option>`).join('')}
        </select>
        <label>Quick issue (tap to fill)</label>
        <div class="bug-chips">
          ${quickChips.map(c => `<button type="button" class="bug-chip" data-act="bug_chip" data-txt="${this.esc(c)}">${this.esc(c)}</button>`).join('')}
        </div>
        <label>Describe what happened</label>
        <textarea id="bugDescInput" name="description" rows="3" required minlength="5" placeholder="Explain what you tapped and what went wrong..."></textarea>
        <label>Screenshot (optional)</label>
        <input type="file" name="screenshot" class="pick" accept="image/*"><div class="pv"></div>
        <div class="row bug-acts" style="justify-content:flex-end;margin-top:.8rem">
          <button type="button" class="btn alt" style="margin:0" data-act="closebug">Cancel</button>
          <button type="submit" class="btn" style="margin:0">Send Report</button>
        </div>
      </form>
    </div></div>`;
  },
  logoutModal() {
    return `<div class="modal" role="dialog" aria-modal="true"><div class="mbox"><div class="mic">${this.icon('logout')}</div><h2>Leaving already?</h2>
      <p class="muted">Your progress is saved. You can sign back in anytime.</p>
      <div class="row" style="justify-content:center"><button class="btn alt" data-act="cancelout">Stay</button><button class="btn" data-act="logout">Log out</button></div></div></div>`;
  },

  attendance(slots, days, sel, recs, canProof, m, excuse, today) {
    const d = days[sel - 1], A = SPES.AttendanceModel;
    const isWFH = A.isWorkFromHome(d.date), rest = A.isRestDay(d.date), hol = A.holidayOn(d.date);
    const extraDays = Math.max(0, days.length - 20);
    const canExcuse = !rest && !hol && !isWFH && d.date <= (today || A.day()) && d.state !== 'full' && (!excuse || excuse.status === 'rejected');
    const excuseCard = excuse
      ? `<div class="card excuse-card"><div class="row"><h3 style="margin:0">Excuse request · ${this.esc(excuse.category)}</h3>
          <span class="tag ${excuse.status === 'approved' ? 'exc' : excuse.status === 'rejected' ? 'bad' : 'gold'}">${excuse.status === 'approved' ? (excuse.makeupGranted ? 'Approved · +1 Make-up Day granted' : 'Approved (Excused)') : excuse.status === 'rejected' ? 'Declined' : 'Pending admin approval'}</span></div>
          <p style="margin:.5rem 0">${this.esc(excuse.reason)}</p>
          ${excuse.photo ? `<a href="${excuse.photo}" target="_blank" rel="noopener"><img class="thumb" src="${excuse.photo}" alt="Excuse proof" style="max-width:260px"></a>` : ''}</div>`
      : '';
    const excuseForm = canExcuse
      ? `<details class="card excuse-card"><summary><b>Absent or excused on Day ${sel} (${d.date})?</b> <span class="muted">Click here to file an excuse &amp; request a +1 make-up workday</span></summary>
          <form data-form="excuse" data-date="${d.date}" style="margin-top:.8rem">
            <label>Reason category</label>
            <select name="category" required>
              <option>Medical / Sick</option>
              <option>School Exam / Requirement</option>
              <option>Family Emergency</option>
              <option>Official Errand / Other</option>
            </select>
            <label>Explain your excuse</label>
            <textarea name="reason" rows="3" required minlength="10" placeholder="Briefly explain why you are unable to attend today (minimum 10 characters)..."></textarea>
            <label>Supporting photo / excuse letter (optional)</label>
            <input type="file" name="photo" class="pick" accept="image/*"><div class="pv"></div>
            <button class="btn" type="submit">Submit excuse for admin approval</button>
          </form></details>`
      : '';
    return `<div class="ch"><div><h1 style="margin:0">Attendance</h1><p class="muted" style="margin:.2rem 0 0">Submit a proof photo (pending Admin review) <b>or</b> show your Attendance QR Code to the Admin scanner for instant approval.</p></div><button type="button" class="btn alt" style="margin:0" data-act="tab" data-t="profile">Show My QR Code</button></div>
      <p class="muted">Your Day 1 is <b>${days[0].date}</b>.${extraDays ? ` · <span class="tag exc">+${extraDays} make-up day${extraDays > 1 ? 's' : ''} added</span>` : ''}</p>${this.dayPicker(days, sel, 'attday')}${this.msg(m)}
      <div class="card tile row"><div><h2 style="margin:0">Day ${sel} ${d.makeup ? '<span class="tag gold">Patch-up / Make-up Day</span>' : ''}</h2><span class="tag ${d.state === 'full' ? 'ok' : d.state === 'hol' ? 'hol' : d.state === 'exc' ? 'exc' : d.state === 'abs' ? 'bad' : 'gold'}">${rest ? 'Rest day' : hol ? 'Holiday' : isWFH ? 'Work from home' : d.label}</span></div><span class="muted" style="margin-left:auto">${d.date}</span></div>
      ${excuseCard}
      ${hol ? `<div class="card"><h3>🎉 Holiday · ${this.esc(hol.title)}</h3><p>Declared by the Administrator. No attendance is required on this day, and <b>+1 patch-up workday</b> has been automatically added at the end of your 20-day schedule.</p></div>` : isWFH ? '<div class="card"><h3>Friday · Work from home</h3><p>No attendance submission is required. Friday remains part of the 20 scheduled workdays.</p></div>' : rest ? '<div class="card"><h3>Weekend rest day</h3><p>No attendance is required on Saturday or Sunday. These days are not counted among the 20 workdays.</p></div>' : excuse && excuse.status === 'approved' ? '<div class="card"><h3>Excused workday</h3><p>Your excuse for this day was approved by the Administrator.' + (excuse.makeupGranted ? ' A <b>+1 make-up workday</b> has been added at the end of your schedule so you can still complete all 20 paid days.' : '') + '</p></div>' : `<div class="grid">${Object.entries(slots).map(([k, slot]) => { const r = recs.find(a => a.slot === k), w = A.windowState(k), lock = canProof && !r && !w.open, isQr = r && !r.photo && /QR Scan/i.test(r.reviewedBy || ''); return `<div class="card tile ${lock ? 'locked' : ''}"><h3>${slot.label}</h3><p class="muted">${slot.rule}</p>${r ? `<span class="tag ${r.status === 'approved' ? 'ok' : r.status === 'rejected' ? 'bad' : 'gold'}">${r.status === 'approved' ? (isQr ? 'Approved · QR Scan' : 'Approved') : r.status === 'rejected' ? 'Rejected' : 'Pending admin review'}</span> ${r.lateMinutes ? `<span class="tag bad">Late ${r.lateMinutes}m${r.pointsDeducted ? ` (−${r.pointsDeducted} pts)` : ''}</span>` : '<span class="tag ok">On time</span>'}<p class="muted">Submitted: ${this.when(r.submittedAt)}</p>${r.photo ? `<a href="${r.photo}" target="_blank" rel="noopener"><img class="thumb" src="${r.photo}" alt="${slot.label} proof"></a>` : ''}` : lock ? this.lockTile(w) : canProof ? `<form data-form="attend" data-slot="${k}"><input type="file" name="photo" class="pick" accept="image/*" capture="environment" required><div class="pv"></div><div class="row"><button class="btn">Upload image</button><button type="reset" class="btn alt">Cancel</button></div></form>` : '<span class="tag">Not submitted</span>'}</div>`; }).join('')}</div>`}
      ${excuseForm}`;
  },

  attendanceConfirmModal() {
    return `<div class="modal" role="dialog" aria-modal="true"><div class="mbox"><div class="mic">${this.CAM}</div><h2>Confirm attendance upload</h2><p class="muted">Are you sure you want to upload this image? It will be sent to the Administrator for review and will remain Pending until approved.</p><div class="row" style="justify-content:center"><button class="btn alt" data-act="attcancel">Cancel</button><button class="btn" data-act="attsubmit">Submit image</button></div></div></div>`;
  },

  noteModal(u) {
    const live = this.noteLive(u), txt = (live && live.text) || '';
    const left = live ? Math.max(1, Math.ceil((864e5 - (Date.now() - new Date(live.at).getTime())) / 36e5)) : 0;
    return `<div class="modal" role="dialog" aria-modal="true"><div class="mbox note-modal">
      <div class="avbig" style="margin-bottom:.6rem">${this.av(u, 'xl')}</div>
      <h2 style="margin-bottom:.2rem">${live ? 'Edit your note' : 'Share a note'}</h2>
      <p class="muted" style="margin:0 0 .8rem">${live ? `Visible above your photo for ~${left} more hour(s).` : 'Shows above your photo for 24 hours to your batchmates & staff.'}</p>
      <form data-form="note">
        <input name="text" id="noteModalInp" maxlength="60" required autofocus placeholder="What's on your mind?" value="${this.esc(txt)}">
        <div class="note-meta"><small class="muted" id="noteCount">${txt.length} / 60</small></div>
        <div class="row" style="justify-content:center;margin-top:.7rem">
          <button type="button" class="btn alt" data-act="closenote">Cancel</button>
          ${live ? '<button type="button" class="btn bad" data-act="delnote">Delete</button>' : ''}
          <button class="btn" type="submit">${live ? 'Update' : 'Share'}</button>
        </div>
      </form>
    </div></div>`;
  },

  profile(u, stats, m) {
    const live = this.noteLive(u);
    return `<h1>Profile</h1>${this.msg(m)}<div class="card"><div class="avbig">
      <button type="button" class="nbub nbub-btn ${live ? '' : 'empty'}" data-act="editnote" title="Click to ${live ? 'edit' : 'add'} your 24-hour note">${live ? this.esc(live.text) : '+ Share a note...'}</button>
      ${this.av(u, 'xl')}<label class="btn alt avl">Change photo<input type="file" class="avpick" accept="image/*" hidden></label>
      <div class="abpick" role="group" aria-label="Photo frame">${[['none', 'None'], ['gold', 'Gold'], ['champion', 'Champion'], ['spark', 'Spark'], ['pulse', 'Pulse'], ['checker', 'Checker'], ['star', 'Star']].map(([k, l]) => `<button type="button" class="abp ${this.frameOf(u, 'xl') === k ? 'on' : ''}" data-act="avborder" data-v="${k}" aria-pressed="${this.frameOf(u, 'xl') === k}"><span class="frame fr-${k} sm"><span class="av plain"></span></span><span>${l}</span></button>`).join('')}</div></div>
      <div class="profile-meta"><b>SPES ID:</b> ${this.esc(u.spesId || 'Not assigned')} · <b>Gender:</b> ${this.esc(u.gender || 'Not specified')}</div><form data-form="name"><label>Full name</label><input name="name" value="${this.esc(u.name)}" required><label>Gender identity</label><select name="gender" required><option value="Male" ${u.gender === 'Male' ? 'selected' : ''}>Male</option><option value="Female" ${u.gender === 'Female' ? 'selected' : ''}>Female</option></select><button class="btn">Save profile</button></form></div>
      <div class="stats">${stats.map((s, i) => `<div class="stat ${i === 0 ? 'hl' : ''}"><span>${s[0]}</span><b>${s[1]}</b></div>`).join('')}</div>
      ${u.role === 'beneficiary' && SPES.IdCard ? SPES.IdCard.section(u) : ''}
      ${u.role === 'beneficiary' && u.pis && SPES.PisView ? `<details class="card" style="margin-top:1rem"><summary style="cursor:pointer;font-weight:700">My Personal Information Sheet <span class="muted" style="font-weight:500">(click to expand)</span></summary><div style="margin-top:.8rem">${SPES.PisView.sheet(u, false)}</div></details>` : ''}`;
  },

  settings(u, sub, hist, m) {
    const st = u.settings || {}, idc = st.idCard || {}, pis = u.pis || {}, e = s => this.esc(s || '');
    const view = sub || 'home';
    const isDark = st.theme === 'dark';
    const chev = '<svg class="ios-chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>';
    const backSvg = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';
    const verifiedSvg = '<svg class="ios-ver" viewBox="0 0 24 24" width="17" height="17" fill="#eab308" aria-label="Verified"><circle cx="12" cy="12" r="10"/><path d="M8.5 12.3l2.3 2.3 4.8-5" fill="none" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const sIc = d => `<span class="ios-ic"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg></span>`;
    const IC = {
      sun: sIc('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>'),
      text: sIc('<path d="M4 7V4h16v3M9 20h6M12 4v16"/>'),
      bolt: sIc('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>'),
      globe: sIc('<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>'),
      sound: sIc('<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14"/>'),
      bell: sIc('<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>'),
      mail: sIc('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/>'),
      clock: sIc('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>'),
      shield: sIc('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'),
      history: sIc('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><polyline points="12 7 12 12 15 14"/>'),
      lock: sIc('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'),
      help: sIc('<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>'),
      star: sIc('<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>'),
      logout: sIc('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>')
    };

    if (view === 'home' || view === 'prefs') {
      const langLbl = (SPES.I18n && SPES.I18n.LANGS && SPES.I18n.LANGS[st.lang || 'en']) || 'English';
      const pushPerm = ('Notification' in window) ? Notification.permission : 'unsupported';
      const pushLbl = pushPerm === 'granted' ? '✓ Active' : pushPerm === 'denied' ? 'Blocked' : 'Off';
      const roleTag = u.role === 'head' ? 'HEAD' : u.role === 'admin' ? 'ADMIN' : (u.batch || 'SPES');
      const bannerSub = u.role === 'head'
        ? 'Account security, verification & full backups.'
        : u.spesId
          ? `ID ${u.spesId} · Password, batch & account security.`
          : 'Manage your password, email & batch settings.';

      return `<div class="ios-set">
        <div class="ios-hd">
          <button type="button" class="ios-back" data-act="tab" data-t="dashboard" aria-label="Back to Dashboard">${backSvg}</button>
          <h1>Settings</h1>
          <span class="ios-hd-sp"></span>
        </div>
        ${this.msg(m)}

        <button type="button" class="ios-prof-card" data-act="tab" data-t="profile">
          ${this.av(u, 'md')}
          <div class="ios-prof-meta">
            <b>${e(u.name)} ${verifiedSvg}</b>
            <span>Edit profile${u.spesId ? ` · ${e(u.spesId)}` : ''}</span>
          </div>
          ${chev}
        </button>

        <button type="button" class="ios-gold-banner" data-act="sub" data-v="account">
          <div class="ios-gold-txt">
            <div class="ios-gold-top"><b>SPES Hub</b><span class="ios-gold-pill">${e(roleTag)}</span></div>
            <span>${e(bannerSub)}</span>
          </div>
          <span class="ios-gold-arr">→</span>
        </button>

        <h3 class="ios-sec-lbl">Appearance</h3>
        <div class="ios-group">
          <div class="ios-row ios-row-theme">
            ${IC.sun}
            <div class="ios-row-txt"><b>Theme</b><small>${isDark ? 'Night mode active' : 'Tap sky to switch'}</small></div>
            <button type="button" class="ios-sky-toggle ${isDark ? 'is-night' : ''}" data-act="theme" data-v="${isDark ? 'light' : 'dark'}" aria-label="Toggle Light or Dark theme">
              <span class="sky-stars"></span>
              <span class="sky-clouds"></span>
              <span class="sky-knob"></span>
            </button>
          </div>
          <div class="ios-row">
            ${IC.text}
            <div class="ios-row-txt"><b>Large text</b><small>Easier to read on mobile</small></div>
            <button type="button" class="ios-sw ${st.fontSize === 'large' ? 'on' : ''}" data-act="pref_font" data-v="${st.fontSize === 'large' ? 'normal' : 'large'}" aria-pressed="${st.fontSize === 'large'}"><i></i></button>
          </div>
          <div class="ios-row">
            ${IC.bolt}
            <div class="ios-row-txt"><b>Reduced motion</b><small>Faster on older phones</small></div>
            <button type="button" class="ios-sw ${st.reduceMotion ? 'on' : ''}" data-act="pref_motion" data-v="${st.reduceMotion ? '0' : '1'}" aria-pressed="${!!st.reduceMotion}"><i></i></button>
          </div>
        </div>

        <h3 class="ios-sec-lbl">Preferences &amp; Alerts</h3>
        <div class="ios-group">
          <div class="ios-row">
            ${IC.globe}
            <div class="ios-row-txt"><b>Language</b></div>
            <select class="ios-inline-sel" data-act="lang" aria-label="Language">${Object.entries(SPES.I18n.LANGS).map(([k, l]) => `<option value="${k}" ${(st.lang || 'en') === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
          </div>
          <div class="ios-row">
            ${IC.sound}
            <div class="ios-row-txt"><b>Sound effects</b><small>Messages, door &amp; game audio</small></div>
            <button type="button" class="ios-sw ${st.sound === false ? '' : 'on'}" data-act="snd" data-v="${st.sound === false ? '1' : '0'}" aria-pressed="${st.sound !== false}"><i></i></button>
          </div>
          <div class="ios-row ios-row-push">
            ${IC.bell}
            <div class="ios-row-txt"><b>Closed-app notifications</b><small>Status: ${pushLbl}</small></div>
            <div class="ios-push-acts">
              <button type="button" class="ios-mini-btn" data-pwa-enable-push>Enable</button>
              <button type="button" class="ios-mini-btn alt" data-pwa-test-push>Test</button>
            </div>
          </div>
          ${u.role === 'beneficiary' ? `
            <div class="ios-row">
              ${IC.mail}
              <div class="ios-row-txt"><b>Batch emails</b><small>Announcement email alerts</small></div>
              <button type="button" class="ios-sw ${st.emailAnnouncements === false ? '' : 'on'}" data-act="pref_email_ann" data-v="${st.emailAnnouncements === false ? '1' : '0'}" aria-pressed="${st.emailAnnouncements !== false}"><i></i></button>
            </div>
            <div class="ios-row">
              ${IC.clock}
              <div class="ios-row-txt"><b>Attendance reminders</b></div>
              <button type="button" class="ios-sw ${st.attReminders === false ? '' : 'on'}" data-act="pref_att_rem" data-v="${st.attReminders === false ? '1' : '0'}" aria-pressed="${st.attReminders !== false}"><i></i></button>
            </div>
          ` : ''}
        </div>

        <h3 class="ios-sec-lbl">App</h3>
        <div class="ios-group">
          <button type="button" class="ios-row ios-btn-row" data-act="sub" data-v="account">
            ${IC.shield}
            <div class="ios-row-txt"><b>Account &amp; Security</b><small>Password, batch${u.role === 'head' ? ', backups' : ''}</small></div>
            ${chev}
          </button>
          <button type="button" class="ios-row ios-btn-row" data-act="sub" data-v="history">
            ${IC.history}
            <div class="ios-row-txt"><b>Activity History</b></div>
            ${chev}
          </button>
          <button type="button" class="ios-row ios-btn-row" data-act="sub" data-v="privacy">
            ${IC.lock}
            <div class="ios-row-txt"><b>Privacy</b><small>RA 10173 Data Privacy Act</small></div>
            ${chev}
          </button>
        </div>

        <h3 class="ios-sec-lbl">Help</h3>
        <div class="ios-group">
          <button type="button" class="ios-row ios-btn-row" data-act="sub" data-v="help">
            ${IC.help}
            <div class="ios-row-txt"><b>Help &amp; Support</b></div>
            ${chev}
          </button>
          ${u.role === 'beneficiary' ? `<button type="button" class="ios-row ios-btn-row" data-act="sub" data-v="feedback">
            ${IC.star}
            <div class="ios-row-txt"><b>Give Feedback</b><small>+20 pts on first feedback</small></div>
            ${chev}
          </button>` : ''}
          <button type="button" class="ios-row ios-btn-row ios-danger" data-act="askout">
            ${IC.logout}
            <div class="ios-row-txt"><b>Log out</b></div>
            ${chev}
          </button>
        </div>
      </div>`;
    }

    const subTitles = { account: 'Account & Security', history: 'Activity History', privacy: 'Privacy & RA 10173', help: 'Help & Support', feedback: 'Give Feedback' };
    let b;
    if (view === 'account') {
      const mobile = idc.contact || pis.mobile || '';
      const emgName = idc.emgName || pis.emgName || '';
      const emgRel = idc.emgRel || pis.emgRel || '';
      const emgContact = idc.emgContact || pis.emgContact || '';
      b = `<div class="card">
          <h3>Account Status &amp; Verification</h3>
          <div class="row" style="gap:.5rem;margin-top:.4rem">
            ${u.email ? `<span class="tag ok">✓ Verified Email: ${e(u.email)}</span>` : '<span class="tag">No email linked</span>'}
            ${u.spesId ? `<span class="tag gold">SPES ID: ${e(u.spesId)}</span>` : ''}
            ${u.batch ? `<span class="tag">Batch: ${e(u.batch)}</span>` : ''}
          </div>
          <p class="muted" style="margin:.6rem 0 0">Signed in on a shared or office computer? You can sign out of every active device at once.</p>
          <button type="button" class="btn bad" style="margin-top:.65rem" data-act="logout_all">Log out from all devices</button>
        </div>
        ${u.role === 'head' ? `<div class="card">
          <h3>💾 Full Backup (Office Head)</h3>
          <p class="muted" style="margin:.2rem 0 .6rem">Download a complete snapshot of all SPES Hub batches, beneficiaries, Personal Information Sheets, attendance records, journals, messages, events, and uploaded photos to your computer or flash drive.</p>
          <div class="row" style="gap:.55rem">
            <a class="btn" href="/api/backup?photos=1" download style="display:inline-block;text-decoration:none;margin:0">📦 Download Database + Photos (.zip)</a>
            <a class="btn alt" href="/api/backup" download style="display:inline-block;text-decoration:none;margin:0">💾 Database Only (.json)</a>
          </div>
        </div>` : ''}
        <form class="card" data-form="name"><h3>Change display name</h3><input name="name" value="${e(u.name)}" required><button class="btn">Save name</button></form>
        ${u.role === 'beneficiary' ? (() => {
          const enrs = (SPES.DB.get('enrollments', []) || []).filter(x => x.userId === u.id);
          const pendingReq = enrs.find(x => x.status === 'pending');
          const historyHtml = enrs.length
            ? `<div style="margin:.55rem 0 .7rem"><small class="muted" style="display:block;margin-bottom:.3rem;font-weight:700">Your SPES Batch History</small><div class="row" style="gap:.4rem;flex-wrap:wrap">${enrs.map(x => {
                const cls = x.status === 'active' ? 'ok' : x.status === 'pending' ? 'gold' : x.status === 'rejected' ? 'bad' : '';
                const lbl = x.status === 'active' ? 'Active' : x.status === 'pending' ? 'Pending Approval' : x.status === 'completed' ? 'Completed' : 'Declined';
                return `<span class="tag ${cls}">${e(x.batch)} (${e(x.year)})${x.spesId ? ` · ${e(x.spesId)}` : ''} — ${lbl}</span>`;
              }).join('')}</div></div>`
            : '';
          return `<form class="card" data-form="enroll_batch">
            <h3>Join New Year Batch (Returning SPES)</h3>
            <p class="muted" style="margin:.15rem 0 .5rem">Returning for another SPES year? Enter the new batch code provided by PESO. Requires Administrator approval — your previous year's SPES ID and records stay safely preserved.</p>
            ${historyHtml}
            ${pendingReq
              ? `<div class="msg info" role="status">Your request to join <b>${e(pendingReq.batch)} (${e(pendingReq.year)})</b> is waiting for PESO Admin approval.</div>`
              : `<label>New Year Batch Code</label><input name="batch" required placeholder="e.g. B1-2027" autocomplete="off"><button class="btn" type="submit">Request to Join Batch</button>`}
          </form>`;
        })() : ''}
        ${u.role === 'beneficiary' ? `<form class="card" data-form="contact">
          <h3>Contact &amp; Emergency Info</h3>
          <p class="muted" style="margin:.15rem 0 .6rem">Updates your SPES ID Card and Personal Information Sheet automatically.</p>
          <label>Mobile number</label><input name="mobile" value="${e(mobile)}" placeholder="e.g. 0965 935 0905">
          <label>Emergency contact person</label><input name="emgName" value="${e(emgName)}" placeholder="Full name">
          <div class="row">
            <div style="flex:1;min-width:150px"><label>Relationship</label><input name="emgRel" value="${e(emgRel)}" placeholder="e.g. Mother / Guardian"></div>
            <div style="flex:1;min-width:150px"><label>Emergency contact no.</label><input name="emgContact" value="${e(emgContact)}" placeholder="e.g. 0912 345 6789"></div>
          </div>
          <button class="btn">Save contact info</button>
        </form>` : ''}
        <form class="card" data-form="pass"><h3>Change password</h3><label>Current password</label><input name="cur" type="password" required autocomplete="current-password"><label>New password</label><input name="next" type="password" required minlength="6" autocomplete="new-password"><button class="btn">Update password</button></form>`;
    } else if (view === 'history') {
      b = `<div class="card"><h3>Recent Activity</h3>${hist.map(h => `<div class="act"><span>${e(h.text)}</span><small>${this.when(h.ts)}</small></div>`).join('') || '<p class="muted">No activity yet.</p>'}</div>`;
    } else if (view === 'privacy') {
      b = `<div class="card privacy-doc">
          <h3>Privacy Policy &amp; Data Privacy Act Compliance</h3>
          <p><strong>SPES Hub</strong> (Special Program for Employment of Students — Davao Oriental Provincial Capitol / PESO) is committed to protecting your personal and sensitive personal information in full compliance with <strong>Republic Act No. 10173</strong>, otherwise known as the <strong>Data Privacy Act of 2012</strong> of the Philippines, and its Implementing Rules and Regulations (IRR).</p>

          <h4>1. Personal Information We Collect</h4>
          <ul>
            <li><b>Account &amp; Identity Data:</b> Full name, gender, username, verified email address, SPES ID number, and batch code.</li>
            <li><b>Personal Information Sheet (PIS):</b> Birthdate, address, contact details, emergency contact, educational background, special classification/PWD status, and formal 1×1/2×2 ID photo.</li>
            <li><b>Program Documentation:</b> Daily attendance time-in/time-out logs (photo proofs or QR scan timestamps), excuse letters, daily work journals, and supporting photos.</li>
            <li><b>System &amp; Learning Records:</b> Learning game scores, badges, in-app messages within your batch/admin, and activity logs.</li>
          </ul>

          <h4>2. Purpose of Collection &amp; Processing</h4>
          <p>Your information is collected and processed <b>strictly for official SPES program administration</b>: verifying beneficiary eligibility, tracking your 20-day work attendance, reviewing daily journals, issuing SPES IDs and certificates, sending official batch announcements, and maintaining safety in case of workplace emergencies. Your data is <b>never sold, rented, or shared</b> with advertisers or unauthorized third parties.</p>

          <h4>3. Security Measures &amp; Access Control</h4>
          <ul>
            <li>All database tables are protected by <b>Row Level Security (RLS)</b> and server-enforced Role-Based Access Control.</li>
            <li>Passwords are encrypted via Supabase Auth; sessions use <b>HttpOnly, Secure, SameSite</b> cookies with hashed tokens.</li>
            <li>All uploaded photos (IDs, attendance proofs, journals, excuses, and chat images) are stored in a <b>private storage bucket</b> accessible only to authorized personnel and the owning user.</li>
            <li>Only the <b>Office Head</b> and authorized <b>SPES Administrators</b> can review program records for official verification.</li>
          </ul>

          <h4>4. Your Rights Under the Data Privacy Act (RA 10173)</h4>
          <ul>
            <li><b>Right to be Informed:</b> Know how and why your personal data is collected and used.</li>
            <li><b>Right to Access:</b> View your Personal Information Sheet, attendance records, and activity history anytime in SPES Hub.</li>
            <li><b>Right to Rectification:</b> Request correction of inaccurate or outdated personal information (you may also update your display name and contact details in Settings).</li>
            <li><b>Right to Object &amp; Opt Out:</b> Control optional notifications such as batch announcement emails in Preferences.</li>
            <li><b>Right to Erasure or Blocking:</b> Request the deletion or removal of your account and personal records through the Office Head / SPES Administrator once your SPES engagement ends.</li>
          </ul>

          <h4>5. Data Retention &amp; Contact</h4>
          <p>Records are retained only as long as necessary to fulfill PESO/DOLE SPES reporting and auditing requirements, after which they may be archived or securely deleted. For privacy concerns, corrections, or data requests, please contact your <b>SPES Administrator or Office Head</b> at the Davao Oriental Provincial Capitol (PESO Office).</p>
        </div>`;
    } else if (view === 'help') {
      b = `<div class="card help-doc">
          <h3>Help &amp; Support Guide</h3>
          <p><b>What is the 5-day duty schedule?</b><br>
            <b>Mon–Fri (On-site, No WFH):</b> Morning Time-In opens <b>6:00 AM</b> (on-time before 7:30 AM · <b>Late 7:30 AM+ = −2 pts/min</b>); Morning Time-Out opens <b>12:00 PM</b> (<b>Late 12:30 PM+ = −2 pts/min</b>); Afternoon Time-In opens <b>12:30 PM</b> (on-time 12:30–1:00 PM · <b>Late 1:01 PM+ = −2 pts/min</b>); Afternoon Time-Out is <b>5:00 PM onwards</b>.<br>
            <b>Sat–Sun:</b> Weekend rest days (no attendance upload needed).</p>
          <p><b>Photo Proof vs. QR Code Attendance:</b><br>
            You can either upload a timestamped duty photo in <b>Attendance</b> (waits for Admin approval) <b>or</b> show your unique <b>Attendance QR Code</b> (in your <b>Profile</b> tab) to the Admin QR Scanner for instant automatic approval.</p>
          <p><b>Holidays &amp; Excuses (+1 Patch-Up / Make-Up Day):</b><br>
            When the Admin declares a <b>Holiday</b> on a workday, Attendance is automatically marked <b>Holiday</b> and <b>+1 patch-up workday</b> is added to your 20-day schedule. If you are sick or have an emergency, file an <b>Excuse</b> in the Attendance tab to request a +1 make-up day.</p>
          <p><b>Forgot Password?</b><br>
            Click <b>Forgot password?</b> on the login page to receive a <b>6-digit verification code</b> in your registered email (or verify with Google) before creating a new password.</p>
          <p><b>Found a Bug?</b><br>
            Click the <b>Report bug</b> button beside the Dark/Light mode switch at the top right to send a report (with optional screenshot) directly to the Administrator.</p>
        </div>`;
    } else {
      b = `<form class="card" data-form="feedback"><h3>Give feedback</h3><p class="muted">Tell us what to improve. Your first feedback gives you +20 points!</p><label>Rating</label><select name="rating"><option>5</option><option>4</option><option>3</option><option>2</option><option>1</option></select><label>Comments and suggestions</label><textarea name="text" rows="5" required></textarea><button class="btn">Send feedback</button></form>`;
    }
    return `<div class="ios-set">
      <div class="ios-hd">
        <button type="button" class="ios-back" data-act="sub" data-v="home" aria-label="Back to Settings">${backSvg}</button>
        <h1>${subTitles[view] || 'Settings'}</h1>
        <span class="ios-hd-sp"></span>
      </div>
      ${this.msg(m)}${b}
    </div>`;
  },

  notifs(list, seen, canDelete = true, openMenuId = null) {
    const ic = { announce: 'announce', event: 'calendar', approval: 'approvals', feedback: 'feedback', bug: 'feedback', attendance: 'attendance', journal: 'journal' };
    const trashSvg = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>';
    const dotsSvg = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';
    return `<div class="ch"><div><h1 style="margin:0">Notifications</h1><p class="muted" style="margin:.15rem 0 0;font-size:.82rem">Swipe left on a notification to reveal Delete, or tap ⋮ for options.</p></div>${canDelete && list.length ? '<button type="button" class="btn bad" style="margin:0;padding:.45rem .9rem;font-size:.85rem" data-act="clearnotifs">Clear all</button>' : ''}</div>
      <div class="nlist">${list.map(n => {
        const menuOpen = String(openMenuId) === String(n.id);
        return `<div class="nswipe ${menuOpen ? 'menu-open' : ''}" data-nswipe="${n.id}">
          <div class="nswipe-bg">
            <button type="button" class="nswipe-del" data-act="delnotif" data-id="${n.id}" aria-label="Delete notification">${trashSvg}<span>Delete</span></button>
          </div>
          <div class="card nrow nswipe-card ${n.ts > (seen || '') ? 'new' : ''}">
            <span class="ni">${this.icon(ic[n.kind] || 'notifs')}</span>
            <div style="flex:1;min-width:0"><b>${this.esc(n.text)}</b><div class="muted">${this.when(n.ts)}</div></div>
            <div class="ndots-wrap">
              <button type="button" class="ndots-btn" data-act="notif_menu" data-id="${n.id}" aria-label="More options" aria-expanded="${menuOpen}">${dotsSvg}</button>
              ${menuOpen ? `<div class="ndots-menu" role="menu">
                <button type="button" data-act="notif_notint" data-id="${n.id}">🚫 Not interested</button>
                <button type="button" class="bad" data-act="delnotif" data-id="${n.id}">🗑️ Delete</button>
              </div>` : ''}
            </div>
          </div>
        </div>`;
      }).join('') || '<p class="muted">You are all caught up.</p>'}</div>`;
  },

  journalsBrowser(batches, users, journals, st = {}, isAdmin = false) {
    const bens = users.filter(x => x.role === 'beneficiary' && x.status === 'approved');
    const submitted = journals.filter(j => j.status === 'submitted');
    const batch = st.batch ? batches.find(b => b.code === st.batch) : null;
    const ben = st.user ? bens.find(x => x.id === st.user) : null;

    // Level 1: All Batches
    if (!batch) {
      return `<h1>Beneficiary Journals</h1>
        <p class="muted">Select a batch to view its beneficiaries and their Day 1–20 journals.</p>
        <div class="grid jrn-grid">${batches.map(b => {
          const mem = bens.filter(x => x.batch === b.code);
          const memIds = new Set(mem.map(x => x.id));
          const subCnt = submitted.filter(j => memIds.has(j.userId)).length;
          return `<button type="button" class="card tile jrn-card" data-act="jrn_batch" data-code="${this.esc(b.code)}">
            <div class="row" style="justify-content:space-between;width:100%"><span class="tag gold">${this.esc(b.code)}</span><span class="tag ok">${subCnt} submitted</span></div>
            <h3 style="margin:.6rem 0 .2rem;text-align:left">${this.esc(b.name)}</h3>
            <p class="muted" style="margin:0;text-align:left">${mem.length} beneficiary${mem.length === 1 ? '' : 'ies'} · Tap to open</p>
          </button>`;
        }).join('') || '<p class="muted">No batches created yet.</p>'}</div>`;
    }

    const mem = bens.filter(x => x.batch === batch.code).sort((a, b) => a.name.localeCompare(b.name));

    // Level 2: All Beneficiaries in Selected Batch
    if (!ben) {
      const q = (st.q || '').trim().toLowerCase();
      return `<div class="row" style="margin-bottom:.6rem">${this.back('jrn_back', 'All Batches', 'batches')}</div>
        <div class="ch"><div><h1 style="margin:0">${this.esc(batch.name)}</h1><p class="muted" style="margin:.15rem 0 0">${this.esc(batch.code)} · ${mem.length} beneficiary${mem.length === 1 ? '' : 'ies'}</p></div></div>
        <input id="jrnSearch" type="search" value="${this.esc(st.q || '')}" placeholder="Search beneficiary name or SPES ID..." autocomplete="off" style="margin:.6rem 0 1rem">
        <div class="jrn-list">${mem.map(x => {
          const mine = submitted.filter(j => j.userId === x.id);
          const ptsTotal = mine.reduce((s, j) => s + (Number(j.pointsAwarded) || 0), 0);
          const hay = `${x.name} ${x.spesId || ''} ${x.username || ''}`.toLowerCase();
          return `<button type="button" class="card jrn-ben-row" data-act="jrn_user" data-id="${x.id}" data-jrn-search="${this.esc(hay)}" ${q && !hay.includes(q) ? 'hidden' : ''}>
            ${this.av(x)}
            <div style="flex:1;min-width:0;text-align:left">
              <b>${this.esc(x.name)}</b>
              <div class="muted" style="font-size:.82rem">${this.esc(x.spesId || '@' + x.username)}</div>
            </div>
            <div class="jrn-ben-meta">
              <span class="tag ${mine.length ? 'ok' : ''}">${mine.length} / 20 days</span>
              ${isAdmin && ptsTotal > 0 ? `<span class="tag gold">★ ${ptsTotal} pts</span>` : ''}
            </div>
          </button>`;
        }).join('') || '<p class="muted">No approved beneficiaries in this batch yet.</p>'}</div>`;
    }

    const benJournals = journals.filter(j => j.userId === ben.id);
    const byDay = Object.fromEntries(benJournals.map(j => [Number(j.day), j]));

    // Level 3: Day 1–20 Grid for Selected Beneficiary
    if (!st.day) {
      const subCnt = benJournals.filter(j => j.status === 'submitted').length;
      return `<div class="row" style="margin-bottom:.6rem">${this.back('jrn_back', batch.name, 'users')}</div>
        <div class="card row" style="gap:.85rem">
          ${this.av(ben)}
          <div style="flex:1;min-width:0">
            <h2 style="margin:0">${this.esc(ben.name)}</h2>
            <div class="muted">${this.esc(ben.spesId || '')} · ${this.esc(batch.code)} · <b>${subCnt} / 20</b> submitted</div>
          </div>
        </div>
        <p class="muted" style="margin:.6rem 0">Tap any day (1–20) to view the journal entry and its photos.</p>
        <div class="jrn-days">${Array.from({ length: 20 }, (_, i) => {
          const day = i + 1, j = byDay[day];
          const isSub = j && j.status === 'submitted', isDraft = j && j.status === 'draft';
          const picsCnt = (j && j.photos && j.photos.length) || 0;
          const pts = (j && Number(j.pointsAwarded)) || 0;
          return `<button type="button" class="jrn-day-tile ${isSub ? 'sub' : isDraft ? 'draft' : 'empty'}" data-act="jrn_day" data-day="${day}">
            <span class="jrn-day-num">Day ${day}</span>
            <span class="jrn-day-st">${isSub ? (pts > 0 && isAdmin ? `★ +${pts} pts` : 'Submitted') : isDraft ? 'Draft' : 'No entry'}</span>
            ${picsCnt ? `<small class="jrn-day-pics">📷 ${picsCnt}</small>` : ''}
          </button>`;
        }).join('')}</div>`;
    }

    // Level 4: Specific Day Detail + Photos + Admin Points
    const day = Number(st.day);
    const j = byDay[day];
    const choices = [20, 40, 60, 80, 100];
    const pts = (j && Number(j.pointsAwarded)) || 0;
    return `<div class="row" style="justify-content:space-between;margin-bottom:.6rem">
        ${this.back('jrn_back', `${ben.name.split(' ')[0]}'s Days`, 'days')}
        <div class="row" style="gap:.4rem">
          <button type="button" class="btn alt" style="margin:0;padding:.38rem .75rem;font-size:.82rem" data-act="jrn_day" data-day="${day - 1}" ${day <= 1 ? 'disabled' : ''}>← Prev</button>
          <button type="button" class="btn alt" style="margin:0;padding:.38rem .75rem;font-size:.82rem" data-act="jrn_day" data-day="${day + 1}" ${day >= 20 ? 'disabled' : ''}>Next →</button>
        </div>
      </div>
      <div class="card">
        <div class="row" style="justify-content:space-between;align-items:flex-start;gap:.5rem">
          <div>
            <h2 style="margin:0">Day ${day} · ${this.esc(ben.name)}</h2>
            <div class="muted">${this.esc(ben.spesId || '')} · ${this.esc(batch.code)}${j && j.date ? ' · ' + this.esc(j.date) : ''}</div>
          </div>
          <span class="tag ${j && j.status === 'submitted' ? 'ok' : j ? 'gold' : ''}">${j ? this.esc(j.status) : 'Not submitted'}</span>
        </div>
        ${!j ? '<p class="muted" style="margin-top:1rem">This beneficiary has not written a journal for Day ' + day + ' yet.</p>' : `
          ${j.event ? `<p style="margin:.8rem 0 .4rem"><span class="tag gold">${this.esc(j.event)}</span></p>` : ''}
          <div class="jrn-body">${this.esc(j.text || '(No text entered)').replace(/\n/g, '<br>')}</div>
          <h3 style="margin:1rem 0 .5rem">Supporting Images (${(j.photos || []).length})</h3>
          ${j.photos && j.photos.length
            ? `<div class="jrn-photos">${j.photos.map((p, idx) => `<button type="button" class="jrn-photo-btn" data-act="imgzoom" data-src="${p}"><img src="${p}" alt="Day ${day} photo ${idx + 1}"></button>`).join('')}</div>`
            : '<p class="muted">No images attached for this day.</p>'}
          ${isAdmin && j.status === 'submitted' ? `<div class="jrn-award-bar">
            <span class="tag ${pts > 0 ? 'ok' : ''}">${pts > 0 ? `★ +${pts} Journal Points (Admin only)` : 'Not scored yet (Admin only)'}</span>
            <div class="row" style="gap:.35rem">
              ${choices.map(p => `<button type="button" class="btn ${pts === p ? '' : 'alt'}" style="margin:0;padding:.38rem .75rem;font-size:.85rem" data-act="awardjournal" data-uid="${j.userId}" data-day="${j.day}" data-pts="${p}">+${p}</button>`).join('')}
              ${pts > 0 ? `<button type="button" class="btn bad" style="margin:0;padding:.38rem .7rem;font-size:.82rem" data-act="awardjournal" data-uid="${j.userId}" data-day="${j.day}" data-pts="0">Clear</button>` : ''}
            </div>
          </div>` : ''}
        `}
      </div>`;
  },
  accountsList(users, q = '') {
    return `<h1>All Accounts &amp; First Day Tracker</h1><p class="muted">Complete directory of SPES Hub accounts with each beneficiary's scheduled Day 1, actual first duty logged, and expected Day 20.</p>
      <label for="acctSearch">Search by name, SPES ID, username, role, or batch</label>
      <input id="acctSearch" type="search" value="${this.esc(q)}" placeholder="Type a name, SPES ID, or batch..." autocomplete="off">
      <div class="card" style="margin-top:.8rem"><div class="tablewrap"><table class="stack">
        <tr><th>Name</th><th>SPES ID</th><th>Batch</th><th>First Day Tracker</th><th>Status</th><th>Action</th></tr>
        ${users.map(u => {
          const hay = `${u.name} ${u.spesId || ''} ${u.username || ''} ${u.role || ''} ${u.batch || ''}`.toLowerCase();
          let fdCell = '—';
          if (u.role === 'beneficiary') {
            const fd = SPES.View.firstDayInfo(u);
            fdCell = `<div style="min-width:190px">
              <div style="font-size:.82rem"><b>Day 1:</b> ${this.esc(fd.scheduled)}${fd.endDate ? ` · <span class="muted">Day 20: ${this.esc(fd.endDate)}</span>` : ''}</div>
              <div style="font-size:.78rem;margin:.15rem 0 .3rem">${fd.started ? `<span class="tag ok" style="font-size:.72rem">Started: ${this.esc(fd.actualDate)}${fd.actualTime ? ` (${this.esc(fd.actualTime)})` : ''}</span>` : '<span class="tag gold" style="font-size:.72rem">Not yet started</span>'}</div>
              <form class="row" data-form="set_start_date" data-uid="${u.id}" style="gap:.3rem;align-items:center">
                <input type="date" name="startDate" value="${this.esc(fd.scheduled)}" required style="width:130px;padding:.24rem .4rem;font-size:.76rem">
                <button class="btn alt" type="submit" style="margin:0;padding:.26rem .55rem;font-size:.74rem">Set</button>
              </form>
            </div>`;
          }
          return `<tr data-acct-search="${this.esc(hay)}">
            <td data-label="Name"><b>${this.esc(u.name)}</b><div class="muted" style="font-size:.78rem">@${this.esc(u.username)} · ${this.esc(u.gender || '—')} · <span class="tag" style="font-size:.7rem">${this.esc(u.role)}</span></div></td>
            <td data-label="SPES ID">${this.esc(u.spesId || '—')}</td>
            <td data-label="Batch">${this.esc(u.batch || '—')}</td>
            <td data-label="First Day Tracker">${fdCell}</td>
            <td data-label="Status"><span class="tag ${u.status === 'approved' ? 'ok' : u.status === 'rejected' ? 'bad' : 'gold'}">${this.esc(u.status || 'approved')}</span></td>
            <td data-label="Action">${u.role === 'beneficiary' ? `<button type="button" class="btn bad" style="margin:0;padding:.38rem .75rem;font-size:.82rem" data-act="deleteuser" data-id="${u.id}">Delete</button>` : '—'}</td>
          </tr>`;
        }).join('') || '<tr><td colspan="6" class="muted">No accounts found.</td></tr>'}
      </table></div></div>`;
  },
  approvals(list, declined, bname, m, enrollReqs = [], userById = () => null) {
    return `<h1>Approvals</h1><p class="muted">New beneficiaries and returning multi-year batch requests must be approved by an Administrator.</p>${this.msg(m)}
      <h2 style="margin-top:1rem">New Account Approvals (${list.length})</h2>
      ${list.map(x => `<div class="card row">${this.av(x)}<div><b>${this.esc(x.name)}</b><div class="muted">@${this.esc(x.username)} · ${this.esc(bname(x.batch))}</div></div>
        <span class="row" style="margin-left:auto"><button class="btn" style="margin:0" data-act="approve" data-id="${x.id}">Approve</button><button class="btn bad" style="margin:0" data-act="decline" data-id="${x.id}">Decline</button></span></div>`).join('') || '<p class="muted">No new accounts are waiting for approval.</p>'}
      <h2 style="margin-top:1.6rem">Returning Batch Requests (${enrollReqs.length})</h2>
      <p class="muted">Approving archives the beneficiary’s previous year SPES ID in history and assigns a fresh SPES ID for the new batch.</p>
      ${enrollReqs.map(r => {
        const ben = userById(r.userId) || { name: 'Beneficiary', username: '', batch: '' };
        return `<div class="card row">${this.av(ben)}<div><b>${this.esc(ben.name)}</b> <span class="tag gold">Returning SPES</span><div class="muted">${ben.batch ? `Current: ${this.esc(ben.batch)} → ` : ''}Requesting: <b>${this.esc(bname(r.batch))} (${this.esc(r.year)})</b></div></div>
          <span class="row" style="margin-left:auto"><button class="btn" style="margin:0" data-act="enroll_approve" data-id="${r.id}">Approve &amp; Issue New ID</button><button class="btn bad" style="margin:0" data-act="enroll_reject" data-id="${r.id}">Decline</button></span></div>`;
      }).join('') || '<p class="muted">No returning batch requests right now.</p>'}
      <h2 style="margin-top:1.6rem">Declined Accounts (${declined.length})</h2>
      <p class="muted">Declined accounts stay here in case the beneficiary contacts you. You can approve them or move them back to pending.</p>
      ${declined.map(x => `<div class="card row">${this.av(x)}<div><b>${this.esc(x.name)}</b> <span class="tag bad">Declined</span><div class="muted">@${this.esc(x.username)} · ${this.esc(bname(x.batch))}</div></div>
        <span class="row" style="margin-left:auto"><button class="btn" style="margin:0" data-act="approve" data-id="${x.id}">Approve</button><button class="btn alt" style="margin:0" data-act="reopen" data-id="${x.id}">Back to pending</button></span></div>`).join('') || '<p class="muted">No declined accounts.</p>'}`;
  },
  feedbackList(list, bugs = []) {
    const openBugs = bugs.filter(b => b.status !== 'resolved').length;
    return `<h1>Feedback &amp; Bug Reports</h1>
      <h2 style="margin-top:.8rem">🐛 Bug Reports ${openBugs ? `<span class="tag bad">${openBugs} open</span>` : `<span class="tag ok">${bugs.length} total</span>`}</h2>
      ${bugs.length ? bugs.map(b => `<div class="card bug-card">
        <div class="row" style="justify-content:space-between;gap:.5rem">
          <div>
            <b>${this.esc(b.name)}</b> ${b.batch ? `<span class="tag" style="font-size:.72rem">${this.esc(b.batch)}</span>` : ''}
            <span class="tag gold">${this.esc(b.page)}</span>
            <span class="tag ${b.status === 'resolved' ? 'ok' : 'bad'}">${b.status === 'resolved' ? 'Resolved' : 'Open'}</span>
          </div>
          <span class="muted" style="font-size:.8rem">${this.when(b.ts)}</span>
        </div>
        <p style="margin:.6rem 0;white-space:pre-line">${this.esc(b.description)}</p>
        ${b.screenshot ? `<div style="margin:.5rem 0"><button type="button" class="jrn-photo-btn" style="max-width:220px" data-act="imgzoom" data-src="${b.screenshot}"><img src="${b.screenshot}" alt="Bug screenshot"></button></div>` : ''}
        <div class="row" style="justify-content:space-between;margin-top:.6rem;padding-top:.55rem;border-top:1px solid var(--line)">
          <span class="muted" style="font-size:.78rem">${b.status === 'resolved' && b.resolvedBy ? `Resolved by ${this.esc(b.resolvedBy)}` : 'Reported via Report Bug button'}</span>
          <button type="button" class="btn ${b.status === 'resolved' ? 'alt' : ''}" style="margin:0;padding:.38rem .85rem;font-size:.82rem" data-act="bug_status" data-id="${b.id}" data-st="${b.status === 'resolved' ? 'open' : 'resolved'}">${b.status === 'resolved' ? 'Reopen' : '✓ Mark Resolved'}</button>
        </div>
      </div>`).join('') : '<p class="muted">No bug reports submitted yet.</p>'}
      <h2 style="margin-top:1.5rem">💬 Beneficiary Feedback (${list.length})</h2>
      ${list.map(f => `<div class="card"><div class="row"><b>${this.esc(f.name)}</b><span class="tag gold">${'★'.repeat(+f.rating)}</span><span class="muted" style="margin-left:auto">${this.when(f.ts)}</span></div><p>${this.esc(f.text)}</p></div>`).join('') || '<p class="muted">No feedback yet.</p>'}`;
  },
  announce(batches, ann, m) {
    return `<h1>Announcements</h1><p class="muted">Users are notified right away. Add a date to also put it on everyone’s calendar.</p>${this.msg(m)}
      <form class="card" data-form="announce"><label>Title</label><input name="title" required><label>Message</label><textarea name="body" rows="3" required></textarea>
        <div class="row"><div><label>Send to</label><select name="to"><option value="all">All batches</option>${batches.map(b => `<option value="${b.code}">${this.esc(b.name)}</option>`).join('')}</select></div><div><label>Event date (optional)</label><input name="date" type="date"></div></div>
        <button class="btn">Send announcement</button></form>
      ${ann.map(a => `<div class="card"><b>${this.esc(a.title)}</b> <span class="muted">· ${this.when(a.ts)}</span><p>${this.esc(a.body)}</p></div>`).join('')}`;
  },
  staffDash(name, stats, links, bx, ex = {}) {
    const tot = Math.max(1, ex.total || 0);
    const pct = v => ex.total ? ((v / tot) * 100).toFixed(1) + '%' : '0.0%';
    const pPct = ex.total ? Math.round((ex.present / tot) * 100) : 0;
    const aPct = ex.total ? Math.round((ex.absent / tot) * 100) : 0;
    const lPct = ex.total ? Math.round((ex.late / tot) * 100) : 0;
    const ePct = ex.total ? Math.round((ex.excused / tot) * 100) : 0;

    // SVG Multi-Line Chart for Attendance Overview
    const trend = ex.trend || [];
    const maxY = Math.max(4, ex.total || 1, ...trend.flatMap(t => [t.present, t.absent, t.late, t.excused]));
    const W = 420, H = 155, padL = 24, padR = 12, padT = 14, padB = 26;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const pt = (i, v) => {
      const x = padL + (trend.length > 1 ? (i / (trend.length - 1)) * plotW : plotW / 2);
      const y = padT + plotH - (Math.min(v, maxY) / maxY) * plotH;
      return [x.toFixed(1), y.toFixed(1)];
    };
    const poly = key => trend.map((t, i) => pt(i, t[key]).join(',')).join(' ');
    const area = key => {
      if (!trend.length) return '';
      const pts = trend.map((t, i) => pt(i, t[key]));
      return `M ${pts[0][0]},${padT + plotH} L ${pts.map(p => p.join(',')).join(' L ')} L ${pts[pts.length - 1][0]},${padT + plotH} Z`;
    };
    const svgChart = trend.length ? `<svg class="sd-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
      <defs>
        <linearGradient id="sdGradPres" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#22c55e" stop-opacity=".35"/><stop offset="100%" stop-color="#22c55e" stop-opacity="0"/></linearGradient>
      </defs>
      ${[0, .5, 1].map(f => {
        const y = (padT + plotH * (1 - f)).toFixed(1);
        return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" class="sd-grid-ln"/><text x="2" y="${Number(y) + 3}" class="sd-axis">${Math.round(maxY * f)}</text>`;
      }).join('')}
      <path d="${area('present')}" fill="url(#sdGradPres)"/>
      <polyline fill="none" stroke="#22c55e" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${poly('present')}"/>
      <polyline fill="none" stroke="#ef4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points="${poly('absent')}"/>
      <polyline fill="none" stroke="#facc15" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points="${poly('late')}"/>
      <polyline fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points="${poly('excused')}"/>
      ${trend.map((t, i) => {
        const [x, y] = pt(i, t.present);
        return `<circle cx="${x}" cy="${y}" r="3.4" fill="#22c55e" stroke="#fff" stroke-width="1.2"/>
          <text x="${x}" y="${H - 6}" text-anchor="middle" class="sd-axis">${this.esc(t.lbl)}</text>`;
      }).join('')}
    </svg>` : '<p class="muted">No attendance trend data yet.</p>';

    // Donut ring stops
    const s1 = pPct, s2 = Math.min(100, s1 + aPct), s3 = Math.min(100, s2 + lPct), s4 = Math.min(100, s3 + ePct);
    const donutStyle = ex.total
      ? `conic-gradient(#22c55e 0% ${s1}%, #ef4444 ${s1}% ${s2}%, #facc15 ${s2}% ${s3}%, #38bdf8 ${s3}% ${s4}%, rgba(148,163,184,.25) ${s4}% 100%)`
      : 'conic-gradient(rgba(148,163,184,.25) 0% 100%)';

    // Action Queue bars (replacing Department Wise Attendance)
    const maxPending = Math.max(5, ex.awaitingApproval || 0, ex.pendingAttendance || 0, ex.total || 1);
    const queueItems = [
      { label: 'Awaiting approval', val: ex.awaitingApproval || 0, pct: Math.min(100, Math.round(((ex.awaitingApproval || 0) / maxPending) * 100)), cls: 'gold', tab: ex.role === 'admin' ? 'approvals' : 'accounts' },
      { label: 'Pending attendance', val: ex.pendingAttendance || 0, pct: Math.min(100, Math.round(((ex.pendingAttendance || 0) / maxPending) * 100)), cls: 'rose', tab: ex.role === 'admin' ? 'review' : 'analytics' },
      { label: 'Journals submitted', val: ex.journalsSubmitted || 0, pct: Math.min(100, Math.round(((ex.journalsSubmitted || 0) / (ex.maxJournals || 1)) * 100)), cls: 'ok', tab: 'journals' }
    ];

    const kpis = [
      { label: 'TOTAL BENEFICIARIES', val: ex.total || 0, sub: '100% approved', cls: 'k-gold', ic: 'accounts' },
      { label: 'PRESENT TODAY', val: ex.present || 0, sub: `${pct(ex.present || 0)} of total`, cls: 'k-ok', ic: 'review' },
      { label: 'ABSENT TODAY', val: ex.absent || 0, sub: `${pct(ex.absent || 0)} of total`, cls: 'k-bad', ic: 'approvals' },
      { label: 'LATE TODAY', val: ex.late || 0, sub: `${pct(ex.late || 0)} of total`, cls: 'k-warn', ic: 'attendance' },
      { label: 'EXCUSED / LEAVE', val: ex.excused || 0, sub: `${pct(ex.excused || 0)} of total`, cls: 'k-sky', ic: 'calendar' }
    ];

    const recentRows = ex.recentRows || [];
    const byDow = ex.byDow || [];

    return `<div class="sd-glass">
      ${this.banner(name, 'Track, analyze & manage SPES beneficiary attendance, approvals, and daily journals.')}

      <div class="sd-kpis">
        ${kpis.map(k => `<div class="glass-card sd-kpi ${k.cls}">
          <div class="sd-kpi-info">
            <span class="sd-kpi-lbl">${k.label}</span>
            <b class="sd-kpi-val">${k.val}</b>
            <small class="sd-kpi-sub">${k.sub}</small>
          </div>
          <span class="sd-kpi-ic">${this.icon(k.ic)}</span>
        </div>`).join('')}
      </div>

      <div class="sd-mid">
        <section class="glass-card sd-panel">
          <div class="sd-ph"><h3>ATTENDANCE OVERVIEW</h3><span class="muted" style="font-size:.76rem">Last 7 workdays</span></div>
          <div class="sd-leg-row">
            <span><i style="background:#22c55e"></i>Present</span>
            <span><i style="background:#ef4444"></i>Absent</span>
            <span><i style="background:#facc15"></i>Late</span>
            <span><i style="background:#38bdf8"></i>Excused</span>
          </div>
          ${svgChart}
        </section>

        <section class="glass-card sd-panel">
          <div class="sd-ph"><h3>ATTENDANCE SUMMARY</h3><span class="muted" style="font-size:.76rem">${this.esc(ex.today || '')}</span></div>
          <div class="sd-donut-wrap">
            <div class="sd-donut" style="background:${donutStyle}">
              <div class="sd-donut-in"><b>${ex.total || 0}</b><small>Total</small></div>
            </div>
            <ul class="sd-sum-list">
              <li><i style="background:#22c55e"></i><span>Present</span><b>${pct(ex.present || 0)} (${ex.present || 0})</b></li>
              <li><i style="background:#ef4444"></i><span>Absent</span><b>${pct(ex.absent || 0)} (${ex.absent || 0})</b></li>
              <li><i style="background:#facc15"></i><span>Late</span><b>${pct(ex.late || 0)} (${ex.late || 0})</b></li>
              <li><i style="background:#38bdf8"></i><span>Excused</span><b>${pct(ex.excused || 0)} (${ex.excused || 0})</b></li>
            </ul>
          </div>
        </section>

        <section class="glass-card sd-panel">
          <div class="sd-ph"><h3>SPES ACTION QUEUE</h3><span class="muted" style="font-size:.76rem">Live status</span></div>
          <div class="sd-q-list">
            ${queueItems.map(q => `<button type="button" class="sd-q-item" data-act="tab" data-t="${q.tab}">
              <div class="sd-q-top"><span>${q.label}</span><b>${q.val}</b></div>
              <div class="sd-q-bar"><i class="${q.cls}" style="width:${Math.max(q.val ? 12 : 4, q.pct)}%"></i></div>
            </button>`).join('')}
          </div>
        </section>
      </div>

      <div class="sd-bot">
        <section class="glass-card sd-panel">
          <div class="sd-ph"><h3>RECENT BENEFICIARY ATTENDANCE</h3><span class="muted" style="font-size:.76rem">Today (${this.esc(ex.today || '')})</span></div>
          <div class="tablewrap">
            <table class="sd-tbl stack">
              <tr><th>SPES ID</th><th>Beneficiary</th><th>Batch</th><th>Status</th><th>AM In</th><th>AM Out</th><th>PM In</th><th>PM Out</th></tr>
              ${recentRows.map(r => {
                const stCls = r.status === 'Present' ? 'ok' : r.status === 'Late' ? 'gold' : r.status === 'Excused' ? 'sky' : 'bad';
                return `<tr>
                  <td data-label="SPES ID"><small>${this.esc(r.user.spesId || '—')}</small></td>
                  <td data-label="Beneficiary"><div class="sd-who">${this.av(r.user)}<b>${this.esc(r.user.name)}</b></div></td>
                  <td data-label="Batch">${this.esc(r.user.batch || '—')}</td>
                  <td data-label="Status"><span class="tag ${stCls}">${r.status}</span></td>
                  <td data-label="AM In">${this.esc(r.amIn || '—')}</td>
                  <td data-label="AM Out">${this.esc(r.amOut || '—')}</td>
                  <td data-label="PM In">${this.esc(r.pmIn || '—')}</td>
                  <td data-label="PM Out">${this.esc(r.pmOut || '—')}</td>
                </tr>`;
              }).join('') || '<tr><td colspan="8" class="muted">No approved beneficiaries yet.</td></tr>'}
            </table>
          </div>
        </section>

        <section class="glass-card sd-panel">
          <div class="sd-ph"><h3>ATTENDANCE BY DAY OF WEEK</h3><span class="muted" style="font-size:.76rem">Mon–Fri</span></div>
          <div class="sd-dow-bars">
            ${byDow.map(d => `<div class="sd-dow-col">
              <span class="sd-dow-val">${d.pct}%</span>
              <div class="sd-dow-track"><div class="sd-dow-fill ${d.wfh ? 'wfh' : d.pct >= 75 ? 'ok' : d.pct >= 45 ? 'warn' : 'bad'}" style="height:${Math.max(6, d.pct)}%"></div></div>
              <small>${d.name}${d.wfh ? '<br><em>WFH</em>' : ''}</small>
            </div>`).join('')}
          </div>
        </section>
      </div>

      <h3 style="margin:1.35rem 0 .65rem">Batches</h3>
      <div class="grid">${bx.map(b => `<div class="glass-card tile"><h3>${this.esc(b.name)}</h3><span class="tag gold">${b.code}</span><p class="muted">Present today</p><div class="score" style="font-size:1.9rem">${b.present} / ${b.members}</div></div>`).join('') || '<p class="muted">No batches yet.</p>'}</div>
      <div class="row" style="margin-top:.8rem">${links.map(([t, l]) => `<button class="btn" data-act="tab" data-t="${t}">${l}</button>`).join('')}</div>
    </div>`;
  },

  analytics(batches, users, att, manual, excuses, journals, batchCode = 'ALL', todayStr = null) {
    const A = SPES.AttendanceModel, U = SPES.UserModel;
    const today = todayStr || SPES.DB.get('serverDate') || A.day();
    const allBens = users.filter(x => x.role === 'beneficiary' && x.status === 'approved');
    const scopeBens = batchCode === 'ALL' ? allBens : allBens.filter(x => x.batch === batchCode);
    const scopeIds = new Set(scopeBens.map(x => x.id));
    const scopeAtt = att.filter(a => scopeIds.has(a.userId) && a.status === 'approved');
    const scopeJrns = journals.filter(j => scopeIds.has(j.userId) && j.status === 'submitted');

    // Per-beneficiary metrics
    let totalExpectedDays = 0, totalPresentDays = 0, totalCheckins = 0, totalOnTime = 0, totalLateMins = 0;
    const perUser = scopeBens.map(b => {
      const wDates = U.workDates(b).filter(ds => ds <= today && !A.isRestDay(ds) && !A.isWorkFromHome(ds) && !A.isHoliday(ds));
      let present = 0, absent = 0, excused = 0;
      for (const ds of wDates) {
        const [, st] = A.dayStatus(b.id, ds, ds === today);
        if (st === 'full' || st === 'part') present++;
        else if (st === 'exc') excused++;
        else if (ds < today) absent++;
      }
      const myAtt = scopeAtt.filter(a => a.userId === b.id);
      const lateHits = myAtt.filter(a => (a.lateMinutes || 0) > 0);
      const lateMins = lateHits.reduce((s, a) => s + (a.lateMinutes || 0), 0);
      const onTimeCnt = myAtt.length - lateHits.length;
      const myJrns = scopeJrns.filter(j => j.userId === b.id).length;

      const denom = Math.max(0, wDates.length - excused);
      totalExpectedDays += denom;
      totalPresentDays += present;
      totalCheckins += myAtt.length;
      totalOnTime += onTimeCnt;
      totalLateMins += lateMins;

      return {
        user: b, present, absent, excused, expected: denom,
        checkins: myAtt.length, onTime: onTimeCnt, lateCount: lateHits.length, lateMins,
        journals: myJrns,
        attPct: denom ? Math.round((present / denom) * 100) : 100
      };
    });

    const attRate = totalExpectedDays ? Math.round((totalPresentDays / totalExpectedDays) * 100) : 0;
    const punctuality = totalCheckins ? Math.round((totalOnTime / totalCheckins) * 100) : 100;
    const maxJournals = scopeBens.length * 20;
    const journalPct = maxJournals ? Math.round((scopeJrns.length / maxJournals) * 100) : 0;

    // Last 10 on-site workdays (Mon–Thu, excluding holidays) up to today
    const recentDays = [];
    const cur = new Date(today + 'T00:00:00');
    let guard = 0;
    while (recentDays.length < 10 && guard < 40) {
      guard++;
      const ds = cur.toLocaleDateString('en-CA');
      if (!A.isRestDay(ds) && !A.isWorkFromHome(ds) && !A.isHoliday(ds)) recentDays.unshift(ds);
      cur.setDate(cur.getDate() - 1);
    }
    const dailySeries = recentDays.map(ds => {
      const eligible = scopeBens.filter(b => U.startDate(b) <= ds);
      const present = eligible.filter(b => {
        const [, st] = A.dayStatus(b.id, ds, ds === today);
        return st === 'full' || st === 'part';
      }).length;
      const pct = eligible.length ? Math.round((present / eligible.length) * 100) : 0;
      const shortLbl = new Date(ds + 'T00:00:00').toLocaleDateString('en', { month: 'short', day: 'numeric' });
      return { ds, shortLbl, present, total: eligible.length, pct };
    });

    // Batch breakdown
    const batchRows = batches.map(b => {
      const mem = allBens.filter(x => x.batch === b.code);
      const memIds = new Set(mem.map(x => x.id));
      let exp = 0, pres = 0;
      for (const m of mem) {
        const wd = U.workDates(m).filter(ds => ds <= today && !A.isRestDay(ds) && !A.isWorkFromHome(ds) && !A.isHoliday(ds));
        for (const ds of wd) {
          const [, st] = A.dayStatus(m.id, ds, ds === today);
          if (st === 'exc') continue;
          exp++;
          if (st === 'full' || st === 'part') pres++;
        }
      }
      const jSub = journals.filter(j => memIds.has(j.userId) && j.status === 'submitted').length;
      return {
        name: b.name, code: b.code, members: mem.length,
        attPct: exp ? Math.round((pres / exp) * 100) : 0,
        jrnPct: mem.length ? Math.round((jSub / (mem.length * 20)) * 100) : 0
      };
    });

    // Most Punctual Top 5
    const punctualTop = perUser
      .filter(x => x.checkins > 0 || x.present > 0)
      .slice()
      .sort((a, b) => (a.lateMins - b.lateMins) || (b.present - a.present) || (b.checkins - a.checkins))
      .slice(0, 5);

    // Frequent Late / Absent Alerts
    const alerts = perUser
      .filter(x => x.absent >= 2 || x.lateCount >= 2 || x.lateMins >= 30)
      .slice()
      .sort((a, b) => (b.absent * 30 + b.lateMins) - (a.absent * 30 + a.lateMins));

    return `<div class="ch">
        <div>
          <h1 style="margin:0">Analytics &amp; Attendance Reports</h1>
          <p class="muted" style="margin:.15rem 0 0">Office Head overview · Daily attendance trends, punctuality, alerts &amp; journal progress.</p>
        </div>
        <select data-act="anbatch" style="width:auto;min-width:170px;margin:0">
          <option value="ALL" ${batchCode === 'ALL' ? 'selected' : ''}>All Batches (${allBens.length})</option>
          ${batches.map(b => `<option value="${this.esc(b.code)}" ${batchCode === b.code ? 'selected' : ''}>${this.esc(b.name)} (${this.esc(b.code)})</option>`).join('')}
        </select>
      </div>

      <div class="stats" style="margin-top:.8rem">
        <div class="stat hl"><span>Attendance Rate</span><b>${attRate}%</b></div>
        <div class="stat"><span>On-Time Punctuality</span><b>${punctuality}%</b></div>
        <div class="stat"><span>Journal Completion</span><b>${journalPct}%</b></div>
        <div class="stat"><span>Active Beneficiaries</span><b>${scopeBens.length}</b></div>
      </div>

      <div class="card">
        <div class="ch"><h3 style="margin:0">Daily Attendance Rate (Last 10 Duty Days)</h3><span class="muted" style="font-size:.82rem">Mon–Thu on-site days</span></div>
        <div class="an-bars">
          ${dailySeries.map(d => `<div class="an-col" title="${d.ds}: ${d.present} / ${d.total} present (${d.pct}%)">
            <span class="an-val">${d.pct}%</span>
            <div class="an-track"><div class="an-fill ${d.pct >= 80 ? 'ok' : d.pct >= 50 ? 'mid' : 'low'}" style="height:${Math.max(4, d.pct)}%"></div></div>
            <small class="an-lbl">${d.shortLbl}</small>
            <small class="an-sub">${d.present}/${d.total}</small>
          </div>`).join('')}
        </div>
      </div>

      <div class="an-grid">
        <section class="card">
          <h3>🏆 Most Punctual Beneficiaries</h3>
          ${punctualTop.length ? `<div class="an-list">${punctualTop.map((x, idx) => `<div class="an-row">
            <span class="an-rank">${idx + 1}</span>
            ${this.av(x.user)}
            <div style="flex:1;min-width:0">
              <b>${this.esc(x.user.name)}</b>
              <div class="muted" style="font-size:.78rem">${this.esc(x.user.batch || '')} · ${x.present} day${x.present === 1 ? '' : 's'} present</div>
            </div>
            <span class="tag ${x.lateMins === 0 ? 'ok' : 'gold'}">${x.lateMins === 0 ? '100% On-Time' : `${x.lateMins}m late`}</span>
          </div>`).join('')}</div>` : '<p class="muted">No attendance check-ins recorded yet.</p>'}
        </section>

        <section class="card">
          <h3>⚠️ Frequent Late / Absent Alerts</h3>
          ${alerts.length ? `<div class="an-list">${alerts.map(x => `<div class="an-row">
            ${this.av(x.user)}
            <div style="flex:1;min-width:0">
              <b>${this.esc(x.user.name)}</b>
              <div class="muted" style="font-size:.78rem">${this.esc(x.user.spesId || '')} · ${this.esc(x.user.batch || '')}</div>
            </div>
            <div class="an-badges">
              ${x.absent >= 2 ? `<span class="tag bad">${x.absent} absent</span>` : ''}
              ${x.lateCount > 0 ? `<span class="tag gold">${x.lateCount} late (${x.lateMins}m)</span>` : ''}
            </div>
          </div>`).join('')}</div>` : '<p class="muted">Great news — no frequent late or absent alerts right now!</p>'}
        </section>
      </div>

      <section class="card">
        <h3>Batch Attendance &amp; Journal Completion</h3>
        ${batchRows.length ? `<div class="an-batches">${batchRows.map(b => `<div class="an-brow">
          <div class="row" style="justify-content:space-between;margin-bottom:.3rem">
            <b>${this.esc(b.name)} <span class="tag gold" style="font-size:.72rem">${this.esc(b.code)}</span></b>
            <span class="muted" style="font-size:.82rem">${b.members} beneficiary${b.members === 1 ? '' : 'ies'}</span>
          </div>
          <div class="an-prog-row"><span>Attendance</span><div class="an-prog"><i style="width:${b.attPct}%"></i></div><b>${b.attPct}%</b></div>
          <div class="an-prog-row"><span>Journals</span><div class="an-prog jrn"><i style="width:${b.jrnPct}%"></i></div><b>${b.jrnPct}%</b></div>
        </div>`).join('')}</div>` : '<p class="muted">No batches created yet.</p>'}
      </section>`;
  }
});
Object.assign(SPES.View.ICONS, {
  notifs: 'M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9zM13.7 21a2 2 0 01-3.4 0', profile: 'M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z', approvals: 'M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM17 11l2 2 4-4',
  announce: 'M3 11v2a1 1 0 001 1h2l5 4V6L6 10H4a1 1 0 00-1 1zM16 8a5 5 0 010 8', feedback: 'M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z', logout: 'M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9'
});

SPES.View.ICONS.answers = 'M9 11l3 3L22 4M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11';
SPES.View.ICONS.messages = 'M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z';
SPES.View.ICONS.personal = 'M4 5h16a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V7a2 2 0 012-2zM8 10a2 2 0 100 4 2 2 0 000-4zm5 1h5M13 14h4';
SPES.View.ICONS.accounts = 'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 7a4 4 0 100 8 4 4 0 000-8zm14 14v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75';
SPES.View.ICONS.analytics = 'M18 20V10M12 20V4M6 20v-6';
SPES.View.ICONS.qrscan = 'M3 7V5a2 2 0 012-2h2M17 3h2a2 2 0 012 2v2M21 17v2a2 2 0 01-2 2h-2M7 21H5a2 2 0 01-2-2v-2M7 7h3v3H7zM14 7h3v3h-3zM7 14h3v3H7zM14 14h3v3h-3z';
