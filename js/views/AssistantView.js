// Spes Hub Assistant — 100% built-in, zero-API-key, role-aware SPES Hub smart assistant.
// Answers SPES Hub rules, live user/staff stats, journal tips & announcement drafts.
// Strictly SPES-only (no learning game answers, no leaking other users' private data).
window.SPES = window.SPES || {};

SPES.Assistant = {
  open: false,
  typing: false,
  voiceOn: true,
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

  speakGreeting(u) {
    if (!u || !this.voiceOn || (SPES.Sound && SPES.Sound.on === false)) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const first = String(u.name || 'there').trim();
      const utter = new SpeechSynthesisUtterance(`Hi ${first}, what can I help you with?`);
      utter.lang = 'en-US';
      utter.rate = 1.0;
      utter.pitch = 1.08;
      const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      const nice = voices.find(v => /en/i.test(v.lang) && /(Google|Aria|Jenny|Samantha|Zira|Natural)/i.test(v.name)) || voices.find(v => /en/i.test(v.lang));
      if (nice) utter.voice = nice;
      window.speechSynthesis.speak(utter);
    } catch {}
  },

  loadPos() {
    if (this._pos) return this._pos;
    try {
      const saved = JSON.parse(localStorage.getItem('spes_ai_pos') || 'null');
      if (saved && typeof saved.x === 'number' && typeof saved.y === 'number') {
        this._pos = saved;
        return saved;
      }
    } catch {}
    return null;
  },

  clampPos(x, y) {
    const pad = 8, sz = window.innerWidth <= 520 ? 54 : 64;
    return {
      x: Math.max(pad, Math.min(window.innerWidth - sz - pad, x)),
      y: Math.max(pad, Math.min(window.innerHeight - sz - pad, y))
    };
  },

  savePos(pos) {
    this._pos = pos;
    try { localStorage.setItem('spes_ai_pos', JSON.stringify(pos)); } catch {}
  },

  applyPos() {
    const w = document.getElementById('spesAiWidget');
    if (!w) return;
    const p = this.loadPos();
    if (p) {
      const c = this.clampPos(p.x, p.y);
      w.style.left = c.x + 'px';
      w.style.top = c.y + 'px';
      w.style.right = 'auto';
      w.style.bottom = 'auto';
      w.classList.toggle('align-left', c.x < window.innerWidth / 2);
      w.classList.toggle('align-top', c.y < window.innerHeight / 2);
    } else {
      w.style.left = '';
      w.style.top = '';
      w.style.right = '';
      w.style.bottom = '';
      w.classList.remove('align-left', 'align-top');
    }
  },

  bindDrag() {
    if (this._dragInit) return;
    this._dragInit = true;
    let drag = null;

    const onStart = e => {
      const fab = e.target && e.target.closest && e.target.closest('.ai-fab');
      if (!fab) return;
      const widget = document.getElementById('spesAiWidget');
      if (!widget) return;
      const pt = e.touches ? e.touches[0] : e;
      const rect = fab.getBoundingClientRect();
      drag = {
        widget,
        sx: pt.clientX,
        sy: pt.clientY,
        ox: rect.left,
        oy: rect.top,
        moved: false
      };
      this._wasDragged = false;
    };

    const onMove = e => {
      if (!drag) return;
      const pt = e.touches ? e.touches[0] : e;
      const dx = pt.clientX - drag.sx;
      const dy = pt.clientY - drag.sy;
      if (!drag.moved && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
        drag.moved = true;
        this._wasDragged = true;
        drag.widget.classList.add('is-dragging');
      }
      if (drag.moved) {
        if (e.cancelable) e.preventDefault();
        const next = this.clampPos(drag.ox + dx, drag.oy + dy);
        drag.last = next;
        drag.widget.style.left = next.x + 'px';
        drag.widget.style.top = next.y + 'px';
        drag.widget.style.right = 'auto';
        drag.widget.style.bottom = 'auto';
        drag.widget.classList.toggle('align-left', next.x < window.innerWidth / 2);
        drag.widget.classList.toggle('align-top', next.y < window.innerHeight / 2);
      }
    };

    const onEnd = () => {
      if (!drag) return;
      drag.widget.classList.remove('is-dragging');
      if (drag.moved && drag.last) {
        this.savePos(drag.last);
        setTimeout(() => { this._wasDragged = false; }, 120);
      }
      drag = null;
    };

    window.addEventListener('mousedown', onStart);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onEnd);
    window.addEventListener('touchstart', onStart, { passive: true });
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onEnd, { passive: true });
    window.addEventListener('resize', () => this.applyPos());
  },

  ensureWelcome(u) {
    if (!u) return;
    if (this._uid !== u.id) {
      this._uid = u.id;
      this.msgs = [{
        from: 'bot',
        text: u.role === 'beneficiary'
          ? `Hi ${u.name.split(' ')[0]}! I'm **Spes Hub Assistant** 🤖\nChat with me naturally about your attendance, schedule, QR pass, journals, holidays, or anything in SPES Hub!`
          : `Hello ${u.name}! I'm **Spes Hub Assistant** 🤖\nChat with me anytime for today's live attendance summary, absent list, pending approvals, holiday/backup help, or announcement drafts.`,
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
    if (/(thank|salamat|ty|thx|appreciate)/.test(q)) {
      return { text: `You're welcome, **${u.name.split(' ')[0]}**! 😊 Let me know anytime if you need help with SPES Hub.` };
    }
    if (/(who are you|what are you|your name|what is spes|about spes)/.test(q)) {
      return {
        text: `I'm **Spes Hub Assistant** 🤖 — your guide for **SPES Hub** (*Special Program for Employment of Students*, Davao Oriental Provincial Capitol / PESO). I can check your live SPES status and answer questions about attendance, schedules, QR passes, journals, holidays, and more!`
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
          text: `📢 **Sample Announcement Draft:**\n**Title:** SPES Attendance & Daily Journal Reminder\n**Message:** Good day, SPES Beneficiaries! Please remember to time in before 7:30 AM (opens 6:00 AM), time out 12:00–12:30 PM, afternoon time in 12:30–1:00 PM, and time out 6:00 PM onwards. Don't forget to submit your Daily Journal with supporting photos. Thank you!\n\n*(Tip: Posting in Announcements automatically emails only the selected batch!)*`,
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
        text: `⏰ **SPES 4-Day Workweek Schedule (Mon–Thu, Friday WFH):**\n• **Morning Time-In:** Opens **6:00 AM** · Late **7:30 AM+** (−2 pts/min)\n• **Morning Time-Out:** Opens **12:00 PM** · Late **12:30 PM+** (−2 pts/min)\n• **Afternoon Time-In:** Opens **12:30 PM** · Late **1:01 PM+** (−2 pts/min)\n• **Afternoon Time-Out:** **6:00 PM onwards** (no late deduction)\n• **Friday:** Work From Home (no attendance upload needed).\n\nApplies to **both Photo Proof and Admin QR Scanner**!`,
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

  async send(u, text) {
    const clean = String(text || '').trim();
    if (!clean || !u || this.typing) return;
    this.ensureWelcome(u);
    const history = this.msgs.slice(-8).map(m => ({ from: m.from, text: m.text }));
    this.msgs.push({ from: 'user', text: clean, ts: Date.now() });
    this.typing = true;
    this.mountWidget(u);

    const minDelay = new Promise(ok => setTimeout(ok, 2000));
    let botReply = null;
    try {
      const [r] = await Promise.all([
        SPES.API.post('/api/ai/chat', {
          message: clean,
          history,
          context: this.buildContext(u)
        }),
        minDelay
      ]);
      if (r && r.ok && r.data && r.data.reply) {
        botReply = { text: r.data.reply, action: null };
      }
    } catch {
      await minDelay;
    }

    if (!botReply) {
      botReply = this.reply(u, clean);
    }

    this.typing = false;
    this.msgs.push({ from: 'bot', text: botReply.text, action: botReply.action || null, ts: Date.now() });
    if (this.msgs.length > 40) this.msgs = this.msgs.slice(-40);
    this.mountWidget(u);
    const inp = document.getElementById('aiInput');
    if (inp) inp.focus();
  },

  html(u) {
    if (!u) return '';
    this.ensureWelcome(u);
    const chips = this.quickPrompts(u);
    return `<div class="ai-widget ${this.open ? 'is-open' : ''}" id="spesAiWidget">
      ${this.open ? `<div class="ai-panel" role="dialog" aria-label="Spes Hub Assistant">
        <div class="ai-head">
          <img class="ai-bot-img" src="img/spes-bot.png" alt="Spes Hub Assistant">
          <div class="ai-htxt"><b>Spes Hub Assistant</b><small><i class="ai-dot"></i>Online · Drag robot to move</small></div>
          <button type="button" class="ai-hbtn" data-act="ai_voice" title="${this.voiceOn ? 'Mute voice greeting' : 'Enable voice greeting'}">${this.voiceOn ? '🔊' : '🔇'}</button>
          <button type="button" class="ai-hbtn" data-act="ai_clear" title="Clear chat">↺</button>
          <button type="button" class="ai-hbtn" data-act="ai_close" title="Close">✕</button>
        </div>
        <div class="ai-msgs" id="aiMsgs">
          ${this.msgs.map(m => `<div class="ai-row ${m.from}">
            ${m.from === 'bot' ? '<img class="ai-mini-bot" src="img/spes-bot.png" alt="">' : ''}
            <div class="ai-bub">
              <div>${this.fmt(m.text)}</div>
              ${m.action ? `<button type="button" class="ai-go-btn" data-act="ai_nav" data-t="${this.esc(m.action[0])}">${this.esc(m.action[1])} →</button>` : ''}
            </div>
          </div>`).join('')}
          ${this.typing ? `<div class="ai-row bot"><img class="ai-mini-bot" src="img/spes-bot.png" alt=""><div class="ai-bub ai-typing"><i></i><i></i><i></i></div></div>` : ''}
        </div>
        <div class="ai-chips">
          ${chips.map(c => `<button type="button" class="ai-chip" data-act="ai_quick" data-q="${this.esc(c)}">${this.esc(c)}</button>`).join('')}
        </div>
        <form class="ai-bar" data-form="ai_chat">
          <input name="q" id="aiInput" maxlength="500" autocomplete="off" placeholder="Ask Spes Hub Assistant...">
          <button type="submit" class="btn ai-send" style="margin:0">Send</button>
        </form>
      </div>` : ''}
      <button type="button" class="ai-fab" data-act="ai_toggle" aria-label="Open Spes Hub Assistant" title="Click to chat · Drag to move anywhere">
        <img src="img/spes-bot.png" alt="Spes Hub Assistant" draggable="false">
        <span class="ai-fab-lbl">Spes Hub Assistant</span>
      </button>
    </div>`;
  },

  mountWidget(u) {
    this.bindDrag();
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
