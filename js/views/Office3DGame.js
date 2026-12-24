// Weekly 3D Office Learning Games (8 Rooms = 2/Week for 20-Day SPES Cycle)
// Combines Mode 1 (SPES Office Scavenger Hunt 3D) & Mode 2 (Find Office Hazards & Mistakes 3D)
// Features: Sequential room unlock, Jarvis personalized voice briefing before entry,
// Three.js 360° rotatable 3D Capitol office, +20 pts per find, -1 pt per wrong click.
window.SPES = window.SPES || {};

SPES.Office3D = {
  ROOMS: [
    {
      id: 0, week: 1, days: 'Days 1–5', mode: 'hunt', modeLabel: 'Scavenger Hunt 3D',
      title: 'PESO Front Desk Essentials',
      accent: 0xf97316, wallColor: 0xfafaf8, floorColor: 0xfde2b8,
      brief: 'Find 5 essential SPES front desk items hidden around the 3D PESO office to start Week 1 strong.',
      items: [
        { id: 'spes_id', name: 'SPES ID & QR Pass', shape: 'card', color: 0xfacc15, pos: [-0.55, 0.89, 1.35], tip: 'Always wear your official SPES ID & Back QR Pass for fast Admin attendance scanning.' },
        { id: 'dtr_book', name: 'DTR Logbook', shape: 'book', color: 0x2563eb, pos: [0.65, 0.90, 0.95], tip: 'Verify your AM/PM Time-In and Time-Out entries daily in Philippine Time (Asia/Manila).' },
        { id: 'stamp', name: 'Official Rubber Stamp', shape: 'stamp', color: 0xdc2626, pos: [-2.45, 0.91, -1.65], tip: 'Official PESO stamps validate received documents and must be kept neatly on the desk.' },
        { id: 'memo_env', name: 'Memo Envelope', shape: 'folder', color: 0xf59e0b, pos: [1.35, 0.89, -2.35], tip: 'Check Capitol memos pinned or placed near the notice area for Holidays and WFH advisories.' },
        { id: 'stapler', name: 'Office Stapler', shape: 'box', color: 0x0f172a, pos: [0.15, 0.89, -2.25], tip: 'Keep multi-page beneficiary forms neatly stapled so pages never get separated.' }
      ]
    },
    {
      id: 1, week: 1, days: 'Days 1–5', mode: 'hazard', modeLabel: 'Office Hazards 3D',
      title: 'Office Safety & Privacy Check',
      accent: 0xef4444, wallColor: 0xfafaf8, floorColor: 0xfde2b8,
      brief: 'Spot and fix 5 workplace safety and RA 10173 data privacy mistakes inside the 3D office.',
      items: [
        { id: 'pis_laptop', name: 'Unlocked PIS Monitor', shape: 'screen', color: 0xef4444, pos: [0.0, 1.24, 1.18], tip: 'RA 10173 Rule: Always lock your computer screen (Win+L) before stepping away from PIS data!' },
        { id: 'coffee_printer', name: 'Coffee Near Monitor', shape: 'cup', color: 0x92400e, pos: [1.55, 0.98, -2.18], tip: 'Keep liquids away from computers and electronics to prevent short circuits and document spills.' },
        { id: 'tangled_cable', name: 'Tangled Floor Cables', shape: 'cable', color: 0x111827, pos: [1.15, 0.06, 2.25], tip: 'Loose floor cables are a major tripping hazard — route cords neatly behind desks.' },
        { id: 'wet_floor', name: 'Wet Floor Puddle', shape: 'puddle', color: 0x38bdf8, pos: [-1.45, 0.03, 0.15], tip: 'Report or wipe floor spills right away and place a warning sign to prevent slips.' },
        { id: 'public_pis', name: 'Public Confidential Folder', shape: 'folder', color: 0xdc2626, pos: [-2.65, 1.24, 1.45], tip: 'Never leave confidential beneficiary folders out in the open — store them securely.' }
      ]
    },
    {
      id: 2, week: 2, days: 'Days 6–10', mode: 'hunt', modeLabel: 'Scavenger Hunt 3D',
      title: 'Records & Filing Room',
      accent: 0x3b82f6, wallColor: 0xf6f8fb, floorColor: 0xfbe5c4,
      brief: 'Locate 5 key records-management items needed to keep Week 2 beneficiary files organized.',
      items: [
        { id: 'pis_folder', name: 'Confidential PIS Folder', shape: 'folder', color: 0xe11d48, pos: [-2.68, 1.72, 2.22], tip: 'Personal Information Sheets (PIS) contain sensitive data protected under RA 10173.' },
        { id: 'batch_binder', name: 'Batch 2 Binder', shape: 'book', color: 0x1d4ed8, pos: [-2.65, 1.26, 1.38], tip: 'Organize SPES documents by Batch Code and Year for fast Office Head auditing.' },
        { id: 'usb_drive', name: 'Backup USB Drive', shape: 'usb', color: 0x06b6d4, pos: [-0.45, 0.89, 1.55], tip: 'Always back up digital reports securely and never leave office USB drives unattended.' },
        { id: 'clipboard', name: 'Attendance Clipboard', shape: 'card', color: 0xd97706, pos: [0.85, 0.89, -2.2], tip: 'Cross-check daily attendance tallies (Present, Absent, Late, Excused) accurately.' },
        { id: 'cabinet_key', name: 'Filing Cabinet Key', shape: 'key', color: 0xeab308, pos: [-2.3, 0.89, -0.75], tip: 'Lock filing cabinets containing personal records at the end of every workday.' }
      ]
    },
    {
      id: 3, week: 2, days: 'Days 6–10', mode: 'hazard', modeLabel: 'Office Hazards 3D',
      title: 'Records Room Audit',
      accent: 0xf97316, wallColor: 0xfafaf8, floorColor: 0xfde2b8,
      brief: 'Inspect the 3D records room and fix 5 document security and workplace hazards.',
      items: [
        { id: 'unshredded', name: 'Unshredded Sensitive Sheet', shape: 'folder', color: 0xf43f5e, pos: [1.85, 0.06, 0.45], tip: 'Shred discarded drafts containing names, addresses, or phone numbers before disposal.' },
        { id: 'open_drawer', name: 'Open Confidential Drawer', shape: 'box', color: 0xdc2626, pos: [-2.18, 0.72, 2.22], tip: 'An open filing drawer is both a shin-bump injury hazard and a privacy risk.' },
        { id: 'blocked_exit', name: 'Blocked Doorway Box', shape: 'crate', color: 0xb45309, pos: [-2.05, 0.28, 0.55], tip: 'Keep office doors, aisles, and emergency exits 100% clear of stacked boxes at all times.' },
        { id: 'sticky_pw', name: 'Exposed Password Note', shape: 'card', color: 0xfde047, pos: [-2.42, 1.24, -1.95], tip: 'Never write login passwords on sticky notes attached to office monitors!' },
        { id: 'lost_id', name: 'Misplaced ID Card', shape: 'card', color: 0x38bdf8, pos: [-0.25, 0.04, 2.45], tip: 'Turn in misplaced ID passes immediately to the PESO Administrator.' }
      ]
    },
    {
      id: 4, week: 3, days: 'Days 11–15', mode: 'hunt', modeLabel: 'Scavenger Hunt 3D',
      title: 'Capitol Admin & Mail Desk',
      accent: 0x10b981, wallColor: 0xf7faf8, floorColor: 0xfce6c2,
      brief: 'Find 5 important administrative and daily journal items for Week 3 Capitol duties.',
      items: [
        { id: 'holiday_memo', name: 'Capitol Holiday Memo', shape: 'card', color: 0x10b981, pos: [-2.94, 1.88, -0.55], tip: 'Declared Capitol Holidays automatically add +1 patch-up day to your 20-day SPES calendar.' },
        { id: 'excuse_tray', name: 'Excuse Letter Tray', shape: 'folder', color: 0x6366f1, pos: [0.25, 0.89, 1.48], tip: 'Submit valid excuse letters promptly so approved absences grant a make-up workday.' },
        { id: 'journal_book', name: 'Daily Work Journal', shape: 'book', color: 0x059669, pos: [-2.35, 0.90, -1.3], tip: 'Write clear daily task logs and attach workplace photos to earn Admin merit points.' },
        { id: 'toner_box', name: 'Printer Toner Box', shape: 'crate', color: 0x1e293b, pos: [2.45, 0.28, -0.85], tip: 'Keep spare supplies neatly labeled and stored off busy walkways.' },
        { id: 'first_aid', name: 'Office First-Aid Kit', shape: 'medkit', color: 0xef4444, pos: [-2.68, 1.78, 2.22], tip: 'Know where the office First-Aid Kit is located in case of minor cuts or emergencies.' }
      ]
    },
    {
      id: 5, week: 3, days: 'Days 11–15', mode: 'hazard', modeLabel: 'Office Hazards 3D',
      title: 'Cybersecurity & Desk Hygiene',
      accent: 0x06b6d4, wallColor: 0xf5f9fc, floorColor: 0xfbe5c4,
      brief: 'Find 5 digital security and desk safety mistakes in the 3D office before they cause trouble.',
      items: [
        { id: 'phish_screen', name: 'Phishing Email Screen', shape: 'screen', color: 0xf97316, pos: [0.35, 1.26, -2.5], tip: 'Never click suspicious links or enter SPES credentials on unofficial websites.' },
        { id: 'loose_usb', name: 'Unknown Flash Drive', shape: 'usb', color: 0xe11d48, pos: [0.55, 0.89, 1.55], tip: 'Never plug unknown USB drives into Capitol computers — they may carry malware.' },
        { id: 'overload_strip', name: 'Overloaded Power Strip', shape: 'cable', color: 0xdc2626, pos: [1.65, 0.06, -1.35], tip: 'Avoid daisy-chaining power strips; overloaded outlets can cause electrical fires.' },
        { id: 'messy_stack', name: 'Leaning Folder Stack', shape: 'crate', color: 0xf59e0b, pos: [-2.65, 1.44, 1.38], tip: 'Keep stacks low and balanced so heavy binders cannot fall on coworkers.' },
        { id: 'spray_bottle', name: 'Unlabeled Chemical Spray', shape: 'cup', color: 0x84cc16, pos: [-2.28, 0.98, -2.25], tip: 'Store cleaning sprays away from desks and clearly labeled to avoid accidental misuse.' }
      ]
    },
    {
      id: 6, week: 4, days: 'Days 16–20', mode: 'hunt', modeLabel: 'Scavenger Hunt 3D',
      title: 'Graduation & Clearance Prep',
      accent: 0x8b5cf6, wallColor: 0xf8f6fc, floorColor: 0xfde2b8,
      brief: 'Gather all 5 final Week 4 clearance documents to complete your 20-day SPES journey!',
      items: [
        { id: 'report_docx', name: '20-Day Journal Report', shape: 'book', color: 0x2563eb, pos: [-0.4, 0.90, 1.45], tip: 'Complete all 20 Daily Journals to unlock your official Beneficiary .DOCX Accomplishment export!' },
        { id: 'signed_dtr', name: 'Signed DTR Sheet', shape: 'folder', color: 0x16a34a, pos: [1.25, 0.89, -2.2], tip: 'Ensure your 20-day attendance record is verified before submitting final clearance.' },
        { id: 'spes_cert', name: 'SPES Completion Cert', shape: 'card', color: 0xfacc15, pos: [-2.94, 1.95, -1.2], tip: 'Finishing your SPES learning milestones unlocks your official digital certificate.' },
        { id: 'eval_form', name: 'Evaluation Form', shape: 'folder', color: 0x8b5cf6, pos: [-2.35, 0.89, -1.75], tip: 'Honest stakeholder feedback helps PESO continuously improve the SPES program.' },
        { id: 'clearance_stamp', name: 'Clearance Stamp', shape: 'stamp', color: 0x10b981, pos: [0.7, 0.91, 1.15], tip: 'Have your office supervisor verify and clear your completed 20-day deployment.' }
      ]
    },
    {
      id: 7, week: 4, days: 'Days 16–20', mode: 'hazard', modeLabel: 'Office Hazards 3D',
      title: 'Final Capitol Inspection',
      accent: 0xec4899, wallColor: 0xfbf7fa, floorColor: 0xfde2b8,
      brief: 'Complete the final Week 4 office handover by finding and fixing 5 end-of-duty mistakes.',
      items: [
        { id: 'unreturned_key', name: 'Unreturned Office Key', shape: 'key', color: 0xf59e0b, pos: [0.45, 0.89, 1.42], tip: 'Always return borrowed office keys, lanyards, and equipment before your final day.' },
        { id: 'left_monitor', name: 'Left-On Workstation', shape: 'screen', color: 0xec4899, pos: [1.55, 1.26, -2.5], tip: 'Log out of all shared office computers and shut down workstations to save energy.' },
        { id: 'unarchived_pis', name: 'Unarchived PIS Stack', shape: 'folder', color: 0xdc2626, pos: [0.65, 0.06, -0.35], tip: 'Hand over all beneficiary files to PESO records staff for proper RA 10173 archiving.' },
        { id: 'ink_spill', name: 'Spilled Ink Bottle', shape: 'puddle', color: 0x1e1b4b, pos: [-2.28, 0.88, -1.1], tip: 'Clean work surfaces and restock printer supplies neatly before finishing duty.' },
        { id: 'guest_log', name: 'Unchecked Guest Logbook', shape: 'book', color: 0x0ea5e9, pos: [-2.68, 1.72, 2.22], tip: 'Review and close out visitor/endorsement logs accurately at the end of your shift.' }
      ]
    }
  ],

  _root: null,
  _scene: null,
  _camera: null,
  _renderer: null,
  _raf: 0,
  _roomIdx: -1,
  _targets: [],
  _foundLocal: new Set(),
  _sessionPts: 0,
  _audio: null,
  _yaw: 0.78,
  _pitch: 0.56,
  _dist: 9.2,
  _dragging: false,
  _moved: 0,
  _lastX: 0,
  _lastY: 0,
  _hintTimer: 0,
  _hintMesh: null,
  _animating: [],

  esc(s) {
    return (SPES.View && SPES.View.esc) ? SPES.View.esc(s || '') : String(s || '');
  },

  progress(u) {
    const o = u && u.settings && u.settings.office3d && u.settings.office3d.rooms;
    return (o && typeof o === 'object') ? o : {};
  },

  isUnlocked(u, idx) {
    if (idx === 0) return true;
    const pr = this.progress(u);
    return !!(pr[String(idx - 1)] && pr[String(idx - 1)].done);
  },

  completedCount(u) {
    const pr = this.progress(u);
    return this.ROOMS.filter(r => pr[String(r.id)] && pr[String(r.id)].done).length;
  },

  // Render the 8 Weekly 3D Office Mission Rooms inside Learning Games lobby
  renderLobbySection(u) {
    const pr = this.progress(u);
    const done = this.completedCount(u);
    const weeks = [1, 2, 3, 4];
    const lockSvg = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
    const huntSvg = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/><path d="M11 8v6M8 11h6"/></svg>';
    const hazSvg = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';

    return `<section class="o3d-section">
      <div class="o3d-hd">
        <div>
          <h2>3D Office Weekly Missions <span class="tag gold">8 Rooms · 2 / Week</span></h2>
          <p class="muted">Explore a 360° 3D Capitol office! Find SPES items &amp; fix workplace hazards. <b>+20 pts</b> per correct item, <b>−1 pt</b> per wrong click. Complete each room to unlock the next!</p>
        </div>
        <div class="o3d-prog-pill"><b>${done} / 8</b><span>3D Rooms Done</span></div>
      </div>
      <div class="bar"><i style="width:${Math.round((done / 8) * 100)}%"></i></div>
      <div class="o3d-weeks">
        ${weeks.map(w => {
          const wRooms = this.ROOMS.filter(r => r.week === w);
          return `<div class="o3d-week-card">
            <div class="o3d-week-lbl"><b>Week ${w}</b><span>${wRooms[0].days}</span></div>
            <div class="o3d-week-grid">
              ${wRooms.map(rm => {
                const st = pr[String(rm.id)] || { found: [], done: false };
                const open = this.isUnlocked(u, rm.id);
                const sub = st.done
                  ? 'Completed · Replay 3D'
                  : open
                    ? (st.found && st.found.length ? `${st.found.length} / 5 found · Continue` : `${rm.modeLabel} · 5 items`)
                    : `Locked · Finish Room ${rm.id} first`;
                return `<button type="button" class="gt o3d-tile ${st.done ? 'done' : ''} ${open ? '' : 'locked'} ${rm.mode === 'hazard' ? 'is-hazard' : 'is-hunt'}" ${open ? `data-act="office3d_brief" data-room="${rm.id}"` : 'disabled'}>
                  <span class="gi">${!open ? lockSvg : (rm.mode === 'hazard' ? hazSvg : huntSvg)}</span>
                  <small>3D Room ${rm.id + 1} · ${rm.mode === 'hazard' ? 'Hazards' : 'Search'}</small>
                  <b>${this.esc(rm.title)}</b>
                  <em>${this.esc(sub)}</em>
                </button>`;
              }).join('')}
            </div>
          </div>`;
        }).join('')}
      </div>
    </section>`;
  },

  // Jarvis speaks personalized instructions & mechanics before entering a 3D room
  briefingText(u, rm) {
    const first = ((u && u.name) || 'Beneficiary').trim().split(/\s+/)[0];
    const modeInstr = rm.mode === 'hazard'
      ? 'Your mission is to find and fix 5 workplace safety and data privacy hazards hidden inside this 3D Capitol office.'
      : 'Your mission is to search and find 5 essential SPES office items hidden around this 3D Capitol office.';
    return `Hello, ${first}! Welcome to Week ${rm.week}, 3D Room ${rm.id + 1}: ${rm.title}. ${modeInstr} Here are the mechanics: drag anywhere to rotate the 3D office 360 degrees, scroll or pinch to zoom, and tap or click the target items. You earn plus 20 points for every correct item you find, and minus 1 point for each wrong click. Complete all 5 items to unlock the next room. Good luck, ${first}!`;
  },

  stopVoice() {
    if (this._audio) { try { this._audio.pause(); this._audio.src = ''; } catch {} this._audio = null; }
    if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch {} }
  },

  speakJarvis(text) {
    this.stopVoice();
    if (SPES.Sound && !SPES.Sound.on) return;
    const playWebSpeech = () => {
      if (!window.speechSynthesis) return;
      try {
        const ut = new SpeechSynthesisUtterance(text);
        ut.rate = 1.02; ut.pitch = 0.96;
        const voices = window.speechSynthesis.getVoices();
        const pref = voices.find(v => /en-(GB|US)/i.test(v.lang) && /male|daniel|david|google/i.test(v.name)) || voices.find(v => /^en/i.test(v.lang));
        if (pref) ut.voice = pref;
        window.speechSynthesis.speak(ut);
      } catch {}
    };
    try {
      const a = new Audio(`/api/ai/tts?text=${encodeURIComponent(text.slice(0, 320))}`);
      this._audio = a;
      a.onerror = () => playWebSpeech();
      a.play().catch(() => playWebSpeech());
    } catch {
      playWebSpeech();
    }
  },

  openBriefing(roomIdx) {
    const u = SPES.UserModel && SPES.UserModel.session();
    const rm = this.ROOMS[roomIdx];
    if (!u || !rm) return;
    if (!this.isUnlocked(u, roomIdx)) {
      if (SPES.App && SPES.App.flash) SPES.App.flash(`Complete 3D Room ${roomIdx} first to unlock 3D Room ${roomIdx + 1}.`);
      return;
    }
    const first = (u.name || 'Beneficiary').trim().split(/\s+/)[0];
    const speech = this.briefingText(u, rm);
    const root = this._ensureRoot();
    root.className = 'o3d-overlay';
    root.innerHTML = `<div class="o3d-brief-card" role="dialog" aria-modal="true" aria-label="Jarvis 3D Mission Briefing">
      <div class="o3d-jarvis-top">
        <div class="o3d-jarvis-av"><img src="img/spes-bot.png" alt="Jarvis AI"><span class="o3d-eq"><i></i><i></i><i></i><i></i></span></div>
        <div>
          <span class="tag gold">Jarvis AI · Mission Briefing</span>
          <h3>Hello, ${this.esc(first)}!</h3>
          <small class="muted">Week ${rm.week} (${rm.days}) · 3D Room ${rm.id + 1}: ${this.esc(rm.title)}</small>
        </div>
      </div>
      <div class="o3d-speech-box">
        <p>${this.esc(speech)}</p>
      </div>
      <div class="o3d-rules-grid">
        <div class="o3d-rule"><b>🎯 Goal</b><span>Find all 5 ${rm.mode === 'hazard' ? 'office hazards' : 'SPES items'}</span></div>
        <div class="o3d-rule"><b>🔄 Controls</b><span>Drag to rotate 360° · Tap item</span></div>
        <div class="o3d-rule ok"><b>⭐ Correct</b><span>+20 points per item found</span></div>
        <div class="o3d-rule bad"><b>⚠️ Wrong Click</b><span>−1 point per missed click</span></div>
      </div>
      <div class="o3d-brief-acts">
        <button type="button" class="btn alt" data-o3d="replay_voice">🔊 Replay Jarvis</button>
        <button type="button" class="btn alt" data-o3d="close">Cancel</button>
        <button type="button" class="btn" data-o3d="enter" data-room="${rm.id}">Enter 3D Room ▶</button>
      </div>
    </div>`;
    this._briefSpeech = speech;
    this.speakJarvis(speech);
  },

  _ensureRoot() {
    if (this._root && document.body.contains(this._root)) return this._root;
    const el = document.createElement('div');
    el.id = 'spesOffice3DRoot';
    el.addEventListener('click', e => {
      const btn = e.target.closest('[data-o3d]');
      if (!btn) return;
      const act = btn.dataset.o3d;
      if (act === 'close') this.close();
      else if (act === 'replay_voice' && this._briefSpeech) this.speakJarvis(this._briefSpeech);
      else if (act === 'enter') this.launchRoom(Number(btn.dataset.room));
      else if (act === 'hint') this.triggerHint();
      else if (act === 'reset_cam') { this._yaw = 0.78; this._pitch = 0.56; this._dist = 9.2; this._updateCam(); }
      else if (act === 'next_room') { const nr = Number(btn.dataset.room); this.close(); this.openBriefing(nr); }
    });
    document.body.appendChild(el);
    this._root = el;
    return el;
  },

  async _ensureThree() {
    if (window.THREE) return window.THREE;
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js';
      s.onload = () => window.THREE ? resolve(window.THREE) : reject(new Error('Three.js failed to load'));
      s.onerror = () => reject(new Error('Could not load 3D engine (check internet connection).'));
      document.head.appendChild(s);
    });
  },

  async launchRoom(roomIdx) {
    this.stopVoice();
    const u = SPES.UserModel && SPES.UserModel.session();
    const rm = this.ROOMS[roomIdx];
    if (!u || !rm) return;

    const root = this._ensureRoot();
    root.className = 'o3d-overlay active';
    const pr = this.progress(u)[String(roomIdx)] || { found: [], done: false };
    const isReplay = !!pr.done;
    this._foundLocal = new Set(isReplay ? [] : (pr.found || []));
    this._roomIdx = roomIdx;
    this._sessionPts = 0;
    this._isReplay = isReplay;
    this._yaw = 0.78; this._pitch = 0.56; this._dist = 9.2;
    this._animating = [];

    const totalPts = SPES.GameModel ? SPES.GameModel.total(u.id) : 0;

    root.innerHTML = `<div class="o3d-stage">
      <div class="o3d-topbar">
        <button type="button" class="o3d-pill-btn" data-o3d="close">✕ Exit</button>
        <div class="o3d-title">
          <small>Week ${rm.week} · 3D Room ${rm.id + 1} (${rm.modeLabel})</small>
          <b>${this.esc(rm.title)}</b>
        </div>
        <div class="o3d-stats">
          <span class="o3d-stat">Found <b id="o3dFoundCnt">${this._foundLocal.size}/5</b></span>
          <span class="o3d-stat gold">Total <b id="o3dTotalPts">${totalPts}</b></span>
          <button type="button" class="o3d-pill-btn" data-o3d="hint" title="Highlight one remaining item">💡 Hint</button>
          <button type="button" class="o3d-pill-btn" data-o3d="reset_cam" title="Reset 3D camera">⟲</button>
        </div>
      </div>

      <div class="o3d-viewport" id="o3dViewport">
        <div class="o3d-loading" id="o3dLoading">Loading 3D Capitol Office…</div>
      </div>

      <div class="o3d-toast" id="o3dToast" aria-live="polite"></div>

      <div class="o3d-checklist" id="o3dChecklist">
        ${rm.items.map(it => `<span class="o3d-chip ${this._foundLocal.has(it.id) ? 'found' : ''}" data-item-chip="${it.id}"><i>${this._foundLocal.has(it.id) ? '✓' : '○'}</i>${this.esc(it.name)}</span>`).join('')}
      </div>
    </div>`;

    try {
      const THREE = await this._ensureThree();
      const loadEl = document.getElementById('o3dLoading');
      if (loadEl) loadEl.remove();
      this._buildScene(THREE, rm);
    } catch (err) {
      const loadEl = document.getElementById('o3dLoading');
      if (loadEl) loadEl.textContent = (err && err.message) || 'Could not start 3D graphics (WebGL required).';
    }
  },

  _makeItemMesh(THREE, item) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: item.color, roughness: 0.35, metalness: 0.15 });
    const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 });
    const sh = item.shape;

    if (sh === 'card') {
      const card = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.22), mat);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.035, 0.06), white);
      stripe.position.set(0, 0.004, -0.04);
      g.add(card, stripe);
    } else if (sh === 'book') {
      const bk = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.32), mat);
      const pages = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.08, 0.29), white);
      pages.position.x = 0.02;
      g.add(bk, pages);
    } else if (sh === 'folder') {
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.32), mat);
      const tab = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.07), mat);
      tab.position.set(-0.1, 0, -0.18);
      g.add(base, tab);
    } else if (sh === 'stamp') {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.14), dark);
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.22, 12), mat);
      handle.position.y = 0.14;
      g.add(foot, handle);
    } else if (sh === 'cup') {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.24, 14), mat);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 14), white);
      lid.position.y = 0.13;
      g.add(cup, lid);
    } else if (sh === 'screen') {
      const glow = new THREE.MeshStandardMaterial({ color: item.color, emissive: item.color, emissiveIntensity: 0.75, roughness: 0.2 });
      const scr = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.42, 0.04), glow);
      g.add(scr);
    } else if (sh === 'cable') {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 10, 20), mat);
      ring.rotation.x = Math.PI / 2;
      const plug = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.14), dark);
      plug.position.set(0.24, 0.03, 0);
      g.add(ring, plug);
    } else if (sh === 'puddle') {
      const pMat = new THREE.MeshStandardMaterial({ color: item.color, roughness: 0.08, metalness: 0.45, transparent: true, opacity: 0.85 });
      const pud = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.48, 0.02, 20), pMat);
      g.add(pud);
    } else if (sh === 'usb') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.1), mat);
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.045, 0.08), new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.8, roughness: 0.2 }));
      tip.position.x = 0.15;
      g.add(body, tip);
    } else if (sh === 'key') {
      const head = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 8, 16), mat);
      head.rotation.x = Math.PI / 2;
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.04), mat);
      shaft.position.x = 0.16;
      g.add(head, shaft);
    } else if (sh === 'crate') {
      const bx = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.48), mat);
      const tape = new THREE.Mesh(new THREE.BoxGeometry(0.57, 0.08, 0.12), white);
      tape.position.y = 0.19;
      g.add(bx, tape);
    } else if (sh === 'medkit') {
      const bx = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.18), white);
      const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.2), mat);
      const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.2), mat);
      g.add(bx, c1, c2);
    } else {
      g.add(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.14), mat));
    }

    // Invisible slightly larger hit-box so tapping on mobile phones is forgiving & effortless!
    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.52, 0.62),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hit.userData.itemId = item.id;
    g.add(hit);
    g.traverse(obj => { obj.userData.itemId = item.id; obj.castShadow = true; });
    g.position.set(item.pos[0], item.pos[1], item.pos[2]);
    return g;
  },

  _buildScene(THREE, rm) {
    const vp = document.getElementById('o3dViewport');
    if (!vp) return;
    const w = vp.clientWidth || window.innerWidth;
    const h = vp.clientHeight || (window.innerHeight - 130);

    // Bright modern studio diorama backdrop matching reference isometric office
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xe6ebf3);
    const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 80);
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    vp.appendChild(renderer.domElement);

    this._scene = scene;
    this._camera = camera;
    this._renderer = renderer;

    // Soft studio lighting + crisp directional sunlight casting soft shadows
    scene.add(new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 0.85));
    const sun = new THREE.DirectionalLight(0xfff9f0, 0.95);
    sun.position.set(7.5, 11, 6.5);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 1024;
    sun.shadow.mapSize.height = 1024;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 28;
    sun.shadow.camera.left = -6; sun.shadow.camera.right = 6;
    sun.shadow.camera.top = 6; sun.shadow.camera.bottom = -6;
    sun.shadow.bias = -0.0005;
    scene.add(sun);
    const fill = new THREE.DirectionalLight(0xdbeafe, 0.35);
    fill.position.set(-6, 5, -4);
    scene.add(fill);

    // Shared Materials (modern isometric office palette)
    const mWhite = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });
    const mWall = new THREE.MeshStandardMaterial({ color: rm.wallColor || 0xfafaf8, roughness: 0.72 });
    const mWallRim = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 });
    const mFloor = new THREE.MeshStandardMaterial({ color: rm.floorColor || 0xfde2b8, roughness: 0.62 });
    const mOrange = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.42 });
    const mSlate = new THREE.MeshStandardMaterial({ color: 0x2f3b48, roughness: 0.48, metalness: 0.12 });
    const mDark = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.2 });
    const mScreen = new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0369a1, emissiveIntensity: 0.38, roughness: 0.2 });
    const mSilver = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.3, metalness: 0.7 });
    const mPot = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.65 });
    const mLeaf = new THREE.MeshStandardMaterial({ color: 0x22a046, roughness: 0.6 });
    const mLeafDark = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.65 });
    const mTrunk = new THREE.MeshStandardMaterial({ color: 0x7c4a21, roughness: 0.85 });

    const box = (gw, gh, gd, mat, x, y, z, shadow = true) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(gw, gh, gd), mat);
      m.position.set(x, y, z);
      if (shadow) { m.castShadow = true; m.receiveShadow = true; }
      scene.add(m);
      return m;
    };

    // Helper: Modern Monitor + Stand + Keyboard + Mouse
    const addMonitor = (x, y, z, rotY = 0) => {
      const g = new THREE.Group();
      const scr = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.42, 0.04), mDark);
      scr.position.set(0, 0.34, 0); scr.castShadow = true;
      const glow = new THREE.Mesh(new THREE.BoxGeometry(0.61, 0.37, 0.044), mScreen);
      glow.position.set(0, 0.34, 0.004);
      const neck = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.05), mSilver);
      neck.position.set(0, 0.08, -0.02);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.16), mSilver);
      foot.position.set(0, 0.01, 0);
      const kb = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.02, 0.14), mDark);
      kb.position.set(0, 0.01, 0.22);
      const ms = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.09), mDark);
      ms.position.set(0.26, 0.01, 0.22);
      g.add(scr, glow, neck, foot, kb, ms);
      g.position.set(x, y, z);
      g.rotation.y = rotY;
      scene.add(g);
    };

    // Helper: Ergonomic Rolling Swivel Office Chair
    const addChair = (x, z, rotY = 0) => {
      const g = new THREE.Group();
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.09, 0.58), mDark);
      seat.position.set(0, 0.52, 0); seat.castShadow = true;
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.68, 0.09), mSlate);
      back.position.set(0, 0.88, -0.26); back.castShadow = true;
      const armL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.4), mDark);
      armL.position.set(-0.32, 0.66, -0.02);
      const armR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.4), mDark);
      armR.position.set(0.32, 0.66, -0.02);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.46, 10), mDark);
      pole.position.set(0, 0.26, 0);
      const base1 = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.04, 0.06), mDark);
      base1.position.set(0, 0.05, 0);
      const base2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.58), mDark);
      base2.position.set(0, 0.05, 0);
      g.add(seat, back, armL, armR, pole, base1, base2);
      g.position.set(x, 0, z);
      g.rotation.y = rotY;
      scene.add(g);
    };

    // Helper: Low-Poly Potted Plant
    const addPlant = (x, y, z, scale = 1, darkPot = false) => {
      const g = new THREE.Group();
      const pot = new THREE.Mesh(new THREE.BoxGeometry(0.36 * scale, 0.3 * scale, 0.36 * scale), darkPot ? mSlate : mPot);
      pot.position.y = 0.15 * scale; pot.castShadow = true;
      g.add(pot);
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.11 * scale, 0.42 * scale, 5), i % 2 ? mLeaf : mLeafDark);
        leaf.position.set(Math.cos(ang) * 0.1 * scale, 0.42 * scale, Math.sin(ang) * 0.1 * scale);
        leaf.rotation.z = -Math.cos(ang) * 0.55;
        leaf.rotation.x = Math.sin(ang) * 0.55;
        leaf.castShadow = true;
        g.add(leaf);
      }
      g.position.set(x, y, z);
      scene.add(g);
    };

    // 1. Elevated Isometric Diorama Floor + Orange Trim + Dark Slate Base Plinth
    box(6.4, 0.46, 6.4, mSlate, 0, -0.31, 0);       // Dark slate plinth base
    box(6.44, 0.08, 6.44, mOrange, 0, -0.05, 0);    // Crisp orange edge trim
    box(6.2, 0.06, 6.2, mFloor, 0, 0.0, 0);         // Warm peach-cream office floor

    // 2. Crisp White Cutaway Corner Walls (Left wall & Back wall)
    box(0.2, 3.0, 6.4, mWall, -3.1, 1.48, 0);       // Left wall
    box(6.4, 3.0, 0.2, mWall, 0, 1.48, -3.1);       // Back wall
    box(0.22, 0.06, 6.42, mWallRim, -3.1, 3.0, 0, false);
    box(6.42, 0.06, 0.22, mWallRim, 0, 3.0, -3.1, false);

    // 3. Left Wall: Tall Dark Filing Cabinet + White Bookshelf with Colorful Binders + Iconic Orange Door
    box(0.62, 1.65, 0.65, mSlate, -2.68, 0.85, 2.22); // Tall 4-drawer dark filing cabinet
    for (let d = 0; d < 4; d++) {
      box(0.03, 0.04, 0.18, mSilver, -2.36, 0.34 + d * 0.38, 2.22, false);
    }
    // White mini bookshelf with colorful binders
    box(0.42, 1.18, 0.82, mWhite, -2.74, 0.62, 1.38);
    const binderCols = [0x0284c7, 0x0ea5e9, 0xfacc15, 0x2563eb, 0x10b981, 0xf97316];
    for (let b = 0; b < 6; b++) {
      const bm = new THREE.MeshStandardMaterial({ color: binderCols[b], roughness: 0.45 });
      box(0.28, 0.32, 0.09, bm, -2.7, 0.84, 1.08 + b * 0.11);
      box(0.28, 0.32, 0.09, bm, -2.7, 0.42, 1.08 + b * 0.11);
    }
    // Bright Orange Office Door + White Frame + Silver Handle
    box(0.08, 2.18, 1.06, mWhite, -2.98, 1.12, 0.35);
    box(0.1, 2.08, 0.94, mOrange, -2.96, 1.07, 0.35);
    box(0.06, 0.16, 0.04, mSilver, -2.89, 1.02, 0.72, false);

    // Framed wall art / certificates on Left Wall
    for (const [fz, fy, fw, fh] of [[2.22, 2.15, 0.48, 0.36], [-0.55, 2.05, 0.4, 0.48], [-1.25, 2.22, 0.48, 0.42]]) {
      box(0.04, fh + 0.06, fw + 0.06, mSlate, -2.98, fy, fz, false);
      box(0.05, fh, fw, mWhite, -2.97, fy, fz, false);
    }

    // 4. Left-Wall Workstation Desk (Dual Monitors + Dark Pedestal + Swivel Chair)
    box(0.88, 0.07, 2.15, mWhite, -2.52, 0.84, -1.65);
    box(0.76, 0.8, 0.62, mSlate, -2.52, 0.41, -2.42);
    box(0.55, 0.78, 0.48, mWhite, -2.62, 0.4, -0.58);
    addMonitor(-2.65, 0.87, -1.25, Math.PI / 2);
    addMonitor(-2.65, 0.87, -2.02, Math.PI / 2);
    addPlant(-2.65, 0.87, -0.78, 0.42);
    addChair(-1.62, -1.62, -Math.PI / 2);

    // 5. Back Wall: Two Framed Modern Windows + Long White Desk + 3 Monitors + Tall Corner Ficus Tree
    for (const wx of [-0.4, 1.25]) {
      box(1.36, 0.82, 0.07, mSlate, wx, 2.18, -2.98, false);
      box(1.24, 0.7, 0.08, mWhite, wx, 2.18, -2.97, false);
    }
    box(2.95, 0.07, 0.92, mWhite, 0.65, 0.84, -2.48);
    box(0.62, 0.8, 0.78, mSlate, -0.52, 0.41, -2.48);
    box(0.68, 0.8, 0.78, mSlate, 1.78, 0.41, -2.48);
    addMonitor(-0.15, 0.87, -2.62, 0);
    addMonitor(0.68, 0.87, -2.62, 0);
    addMonitor(1.52, 0.87, -2.62, 0);
    addPlant(-0.62, 0.87, -2.42, 0.4);
    addPlant(1.08, 0.87, -2.42, 0.38);

    // Tall Corner Office Ficus Tree (far right)
    box(0.52, 0.48, 0.52, mSlate, 2.55, 0.26, -2.25);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.25, 8), mTrunk);
    trunk.position.set(2.55, 1.05, -2.25); trunk.castShadow = true; scene.add(trunk);
    for (const [ox, oy, oz, rad] of [[0, 1.85, 0, 0.52], [-0.22, 1.55, 0.18, 0.36], [0.22, 1.62, -0.14, 0.38], [0, 2.28, 0, 0.38]]) {
      const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 1), oy > 1.8 ? mLeaf : mLeafDark);
      crown.position.set(2.55 + ox, oy, -2.25 + oz); crown.castShadow = true; scene.add(crown);
    }

    // 6. Center Foreground Double-Sided Island Desk (Privacy Divider + 2 Monitors + Orange Drawer + Swivel Chair)
    box(2.35, 0.07, 1.28, mWhite, 0.05, 0.84, 1.22);
    box(2.15, 0.28, 0.06, mSlate, 0.05, 1.0, 1.22);      // Desk privacy divider
    box(0.56, 0.8, 0.96, mSlate, -0.82, 0.41, 1.22);     // Left dark pedestal
    box(0.46, 0.78, 0.72, mOrange, 0.78, 0.4, 1.38);     // Signature orange drawer unit
    box(0.46, 0.78, 0.52, mSlate, 0.78, 0.4, 0.88);
    addMonitor(-0.48, 0.87, 1.36, 0);
    addMonitor(0.48, 0.87, 1.08, Math.PI);
    addPlant(0.12, 0.87, 1.48, 0.36);
    addChair(0.65, -0.05, 0.25);

    // 7. Four Lush Perimeter Potted Plants (matching reference corners!)
    addPlant(-2.35, 0.03, 2.55, 0.92);
    addPlant(-1.25, 0.03, 2.65, 0.88);
    addPlant(-0.15, 0.03, 2.65, 0.88);
    addPlant(2.35, 0.03, 1.35, 0.92);

    // Spawn the 5 Room Target Items (skip already found ones unless replaying)
    this._targets = [];
    for (const item of rm.items) {
      if (this._foundLocal.has(item.id)) continue;
      const mesh = this._makeItemMesh(THREE, item);
      scene.add(mesh);
      this._targets.push({ item, mesh });
    }

    this._updateCam();

    // Pointer Controls: Drag to rotate 360°, Tap/Click to pick object!
    const dom = renderer.domElement;
    const raycaster = new THREE.Raycaster();
    const ptr = new THREE.Vector2();

    dom.addEventListener('pointerdown', e => {
      this._dragging = true;
      this._moved = 0;
      this._lastX = e.clientX;
      this._lastY = e.clientY;
      try { dom.setPointerCapture(e.pointerId); } catch {}
    });
    dom.addEventListener('pointermove', e => {
      if (!this._dragging) return;
      const dx = e.clientX - this._lastX;
      const dy = e.clientY - this._lastY;
      this._moved += Math.hypot(dx, dy);
      this._lastX = e.clientX;
      this._lastY = e.clientY;
      this._yaw -= dx * 0.008;
      this._pitch = Math.max(0.18, Math.min(1.25, this._pitch + dy * 0.007));
      this._updateCam();
    });
    dom.addEventListener('pointerup', e => {
      const wasClick = this._dragging && this._moved < 10;
      this._dragging = false;
      try { dom.releasePointerCapture(e.pointerId); } catch {}
      if (!wasClick) return;

      const rect = dom.getBoundingClientRect();
      ptr.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ptr.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ptr, camera);

      const targetMeshes = this._targets.map(t => t.mesh);
      const hits = raycaster.intersectObjects(targetMeshes, true);
      if (hits.length) {
        const hitId = hits[0].object.userData.itemId;
        const foundObj = this._targets.find(t => t.item.id === hitId);
        if (foundObj) {
          this._onFind(foundObj);
          return;
        }
      }
      // Clicked non-target object -> -1 point!
      this._onMiss();
    });
    dom.addEventListener('wheel', e => {
      e.preventDefault();
      this._dist = Math.max(5.0, Math.min(13.5, this._dist + e.deltaY * 0.005));
      this._updateCam();
    }, { passive: false });

    const onResize = () => {
      if (!this._renderer || !this._camera || !vp) return;
      const nw = vp.clientWidth || window.innerWidth;
      const nh = vp.clientHeight || (window.innerHeight - 130);
      this._camera.aspect = nw / nh;
      this._camera.updateProjectionMatrix();
      this._renderer.setSize(nw, nh);
    };
    this._onResize = onResize;
    window.addEventListener('resize', onResize);

    // 60 FPS Render Loop (celebration spin when found + hint pulse)
    let tick = 0;
    const loop = () => {
      this._raf = requestAnimationFrame(loop);
      tick += 0.03;
      for (let i = this._animating.length - 1; i >= 0; i--) {
        const a = this._animating[i];
        a.t += 0.04;
        a.mesh.position.y += 0.038;
        a.mesh.rotation.y += 0.18;
        const sc = Math.max(0.01, 1 - a.t);
        a.mesh.scale.set(sc, sc, sc);
        if (a.t >= 1) {
          scene.remove(a.mesh);
          this._animating.splice(i, 1);
        }
      }
      if (this._hintMesh && this._hintTimer > 0) {
        this._hintTimer -= 0.016;
        const s = 1 + Math.sin(tick * 6) * 0.25;
        this._hintMesh.scale.set(s, s, s);
        if (this._hintTimer <= 0) {
          this._hintMesh.scale.set(1, 1, 1);
          this._hintMesh = null;
        }
      }
      renderer.render(scene, camera);
    };
    loop();
  },

  _updateCam() {
    if (!this._camera) return;
    const r = this._dist;
    const cx = Math.sin(this._yaw) * Math.cos(this._pitch) * r;
    const cy = Math.sin(this._pitch) * r + 0.9;
    const cz = Math.cos(this._yaw) * Math.cos(this._pitch) * r;
    this._camera.position.set(cx, cy, cz);
    this._camera.lookAt(0, 0.95, -0.2);
  },

  triggerHint() {
    if (!this._targets.length) return;
    const pick = this._targets[0];
    this._hintMesh = pick.mesh;
    this._hintTimer = 2.6;
    this._showToast(`💡 Hint: Look for "${pick.item.name}" pulsing in the 3D room!`, 'info');
  },

  _showToast(msg, kind = 'ok') {
    const el = document.getElementById('o3dToast');
    if (!el) return;
    el.className = `o3d-toast show ${kind}`;
    el.textContent = msg;
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => { el.classList.remove('show'); }, 4200);
  },

  async _onFind(foundObj) {
    const { item, mesh } = foundObj;
    this._targets = this._targets.filter(t => t.item.id !== item.id);
    this._foundLocal.add(item.id);
    this._animating.push({ mesh, t: 0 });
    if (SPES.Sound && SPES.Sound.on) SPES.Sound.play('ok');

    const chip = document.querySelector(`[data-item-chip="${item.id}"]`);
    if (chip) { chip.classList.add('found'); const ic = chip.querySelector('i'); if (ic) ic.textContent = '✓'; }
    const cnt = document.getElementById('o3dFoundCnt');
    if (cnt) cnt.textContent = `${this._foundLocal.size}/5`;

    this._showToast(`✓ ${item.name} (+${this._isReplay ? 0 : 20} pts) — ${item.tip}`, 'ok');

    const r = await SPES.API.post('/api/office3d/action', { room: this._roomIdx, kind: 'find', itemId: item.id });
    if (r && r.ok && r.data) {
      this._syncUserPointsAndProgress(r.data);
    }

    if (this._foundLocal.size >= 5) {
      setTimeout(() => this._showComplete(), 900);
    }
  },

  async _onMiss() {
    if (SPES.Sound && SPES.Sound.on) SPES.Sound.play('bad');
    const vp = document.getElementById('o3dViewport');
    if (vp) { vp.classList.remove('miss-shake'); void vp.offsetWidth; vp.classList.add('miss-shake'); }
    this._showToast(this._isReplay ? 'Not a target item! (Replay mode)' : '✕ Not a target item! (−1 point)', 'bad');

    if (!this._isReplay) {
      const r = await SPES.API.post('/api/office3d/action', { room: this._roomIdx, kind: 'miss' });
      if (r && r.ok && r.data) this._syncUserPointsAndProgress(r.data);
    }
  },

  _syncUserPointsAndProgress(data) {
    const u = SPES.UserModel && SPES.UserModel.session();
    if (!u) return;
    if (typeof data.total === 'number' && SPES.GameModel) {
      SPES.GameModel.setTotal(u.id, data.total);
      const tp = document.getElementById('o3dTotalPts');
      if (tp) tp.textContent = String(data.total);
    }
    if (data.office3d) {
      const settings = { ...(u.settings || {}), office3d: data.office3d };
      SPES.UserModel.updateLocal(u.id, { settings });
    }
  },

  _showComplete() {
    const rm = this.ROOMS[this._roomIdx];
    const nextRoom = this.ROOMS[this._roomIdx + 1] || null;
    const vp = document.getElementById('o3dViewport');
    if (!vp || !rm) return;
    vp.insertAdjacentHTML('beforeend', `<div class="o3d-done-overlay">
      <div class="o3d-done-card">
        <div style="font-size:2.6rem">🏆</div>
        <h3>3D Room ${rm.id + 1} Complete!</h3>
        <p>${this.esc(rm.title)} cleared — all 5 items found! ${nextRoom ? `<b>3D Room ${nextRoom.id + 1}</b> is now unlocked!` : 'You completed all 8 Weekly 3D Office Missions!'}</p>
        <div class="o3d-brief-acts">
          <button type="button" class="btn alt" data-o3d="close">Back to Rooms</button>
          ${nextRoom ? `<button type="button" class="btn" data-o3d="next_room" data-room="${nextRoom.id}">Next: 3D Room ${nextRoom.id + 1} ▶</button>` : ''}
        </div>
      </div>
    </div>`);
  },

  close() {
    this.stopVoice();
    cancelAnimationFrame(this._raf);
    if (this._onResize) { window.removeEventListener('resize', this._onResize); this._onResize = null; }
    if (this._renderer) { try { this._renderer.dispose(); } catch {} this._renderer = null; }
    this._scene = null; this._camera = null; this._targets = []; this._animating = [];
    if (this._root) { this._root.innerHTML = ''; this._root.className = ''; }
    if (SPES.App && SPES.App.render) { SPES.App.anim = false; SPES.App.render(); }
  }
};
