// Weekly 3D Office Learning Games (8 Rooms = 2/Week for 20-Day SPES Cycle)
// Combines Mode 1 (SPES Office Scavenger Hunt 3D) & Mode 2 (Find Office Hazards & Mistakes 3D)
// Features: Sequential room unlock, Jarvis personalized voice briefing before entry,
// Three.js 360° rotatable 3D Capitol office, +20 pts per find, -1 pt per wrong click.
window.SPES = window.SPES || {};

SPES.Office3D = {
  ROOMS: [
    {
      id: 0, week: 1, days: 'Days 1–5', mode: 'hunt', modeLabel: 'Scavenger Hunt',
      title: 'Oak Study & Library Office', photo: 'img/offices/week1.jpg',
      accent: 0xd97706, wallColor: 0xf6f3ee, floorColor: 0xcfb08a,
      brief: 'Search carefully through the cluttered Week 1 Oak Conference & Library office to find 5 hidden SPES front desk items.',
      items: [
        { id: 'spes_id', name: 'SPES ID & QR Pass', shape: 'card', color: 0xeab308, pos: [-0.32, 0.83, 1.15], p2d: [49, 53], tip: 'Always wear your official SPES ID & Back QR Pass for fast Admin attendance scanning.' },
        { id: 'dtr_book', name: 'DTR Logbook', shape: 'book', color: 0x2563eb, pos: [0.38, 0.84, -0.58], p2d: [64, 65], tip: 'Verify your AM/PM Time-In and Time-Out entries daily in Philippine Time (Asia/Manila).' },
        { id: 'stamp', name: 'Official Rubber Stamp', shape: 'stamp', color: 0xb91c1c, pos: [-0.48, 0.84, -1.18], p2d: [38, 38], tip: 'Official PESO stamps validate received documents and must be kept neatly on the desk.' },
        { id: 'memo_env', name: 'Memo Envelope', shape: 'folder', color: 0xd97706, pos: [1.52, 1.34, -2.56], p2d: [79, 25], tip: 'Check Capitol memos placed near the office shelving for Holidays and WFH advisories.' },
        { id: 'stapler', name: 'Office Stapler', shape: 'box', color: 0x1e293b, pos: [0.52, 0.83, 1.48], p2d: [68, 52], tip: 'Keep multi-page beneficiary forms neatly stapled so pages never get separated.' }
      ]
    },
    {
      id: 1, week: 1, days: 'Days 1–5', mode: 'hazard', modeLabel: 'Office Hazards',
      title: 'Library Safety & Privacy Check', photo: 'img/offices/week1.jpg',
      accent: 0xef4444, wallColor: 0xf6f3ee, floorColor: 0xcfb08a,
      brief: 'Spot and fix 5 workplace safety and RA 10173 data privacy mistakes hidden in the Week 1 Oak Library office.',
      items: [
        { id: 'pis_laptop', name: 'Unlocked PIS Laptop', shape: 'screen', color: 0xdc2626, pos: [-0.42, 0.96, -1.38], p2d: [26, 39], tip: 'RA 10173 Rule: Always lock your laptop screen (Win+L) before stepping away from PIS data!' },
        { id: 'coffee_printer', name: 'Coffee Near Laptop', shape: 'cup', color: 0x78350f, pos: [0.54, 0.88, 0.68], p2d: [64, 50], tip: 'Keep liquids away from laptops and electronics to prevent short circuits and document spills.' },
        { id: 'tangled_cable', name: 'Tangled Floor Cables', shape: 'cable', color: 0x111827, pos: [-1.42, 0.05, 1.62], p2d: [18, 79], tip: 'Loose floor cables are a major tripping hazard — route cords neatly behind desks.' },
        { id: 'wet_floor', name: 'Wet Floor Puddle', shape: 'puddle', color: 0x38bdf8, pos: [1.62, 0.03, 2.08], p2d: [82, 82], tip: 'Report or wipe floor spills right away and place a warning sign to prevent slips.' },
        { id: 'public_pis', name: 'Public Confidential Folder', shape: 'folder', color: 0xb91c1c, pos: [1.38, 0.54, 0.62], p2d: [84, 51], tip: 'Never leave confidential beneficiary folders on open benches — store them securely.' }
      ]
    },
    {
      id: 2, week: 2, days: 'Days 6–10', mode: 'hunt', modeLabel: 'Scavenger Hunt',
      title: 'Co-Working & Lounge Hub', photo: 'img/offices/week2.jpg',
      accent: 0x0ea5e9, wallColor: 0xf4efe8, floorColor: 0xd6b48a,
      brief: 'Search among the busy desks, pantry counter, and lounge of Week 2 to locate 5 key collaboration and records items.',
      items: [
        { id: 'pis_folder', name: 'Confidential PIS Folder', shape: 'folder', color: 0xbe123c, pos: [-1.42, 0.83, 1.48], p2d: [38, 68], tip: 'Personal Information Sheets (PIS) contain sensitive data protected under RA 10173.' },
        { id: 'batch_binder', name: 'Batch 2 Binder', shape: 'book', color: 0x1d4ed8, pos: [-1.62, 0.84, -0.82], p2d: [28, 49], tip: 'Organize SPES documents by Batch Code and Year for fast Office Head auditing.' },
        { id: 'usb_drive', name: 'Backup USB Drive', shape: 'usb', color: 0x0891b2, pos: [2.05, 1.04, -0.45], p2d: [88, 42], tip: 'Always back up digital reports securely and never leave office USB drives on pantry counters.' },
        { id: 'clipboard', name: 'Attendance Clipboard', shape: 'card', color: 0xb45309, pos: [1.32, 0.51, 1.28], p2d: [78, 56], tip: 'Cross-check daily attendance tallies (Present, Absent, Late, Excused) accurately.' },
        { id: 'cabinet_key', name: 'Filing Cabinet Key', shape: 'key', color: 0xca8a04, pos: [-0.52, 0.83, 1.72], p2d: [69, 75], tip: 'Lock filing cabinets containing personal records at the end of every workday.' }
      ]
    },
    {
      id: 3, week: 2, days: 'Days 6–10', mode: 'hazard', modeLabel: 'Office Hazards',
      title: 'Co-Working Lounge Audit', photo: 'img/offices/week2.jpg',
      accent: 0xf97316, wallColor: 0xf4efe8, floorColor: 0xd6b48a,
      brief: 'Inspect the crowded Week 2 Co-Working Lounge and fix 5 document security and workplace hazards.',
      items: [
        { id: 'unshredded', name: 'Unshredded Sensitive Sheet', shape: 'folder', color: 0xe11d48, pos: [0.38, 0.05, 0.35], p2d: [53, 55], tip: 'Shred discarded drafts containing names, addresses, or phone numbers before disposal.' },
        { id: 'open_drawer', name: 'Unattended Lounge Bag', shape: 'box', color: 0xb91c1c, pos: [2.18, 0.5, 1.92], p2d: [91, 66], tip: 'Keep bags and equipment off shared lounge paths to avoid trips and theft.' },
        { id: 'blocked_exit', name: 'Blocked Walkway Box', shape: 'crate', color: 0x92400e, pos: [0.18, 0.24, 2.38], p2d: [18, 69], tip: 'Keep office aisles and emergency exits 100% clear of stacked boxes at all times.' },
        { id: 'sticky_pw', name: 'Exposed Password Note', shape: 'card', color: 0xfacc15, pos: [0.95, 1.62, -2.55], p2d: [64, 34], tip: 'Never write login passwords on sticky notes attached to presentation boards or monitors!' },
        { id: 'lost_id', name: 'Misplaced ID Card', shape: 'card', color: 0x0284c7, pos: [1.92, 1.04, 0.35], p2d: [82, 46], tip: 'Turn in misplaced ID passes immediately to the PESO Administrator.' }
      ]
    },
    {
      id: 4, week: 3, days: 'Days 11–15', mode: 'hunt', modeLabel: 'Scavenger Hunt',
      title: 'Modular Cubicle Operations', photo: 'img/offices/week3.jpg',
      accent: 0x10b981, wallColor: 0xf1f5f9, floorColor: 0xd9dce0,
      brief: 'Search all 6 workstations and credenzas in the Week 3 Modular Cubicle suite to find 5 administrative items.',
      items: [
        { id: 'holiday_memo', name: 'Capitol Holiday Memo', shape: 'card', color: 0x059669, pos: [-1.48, 0.83, -1.68], p2d: [51, 23], tip: 'Declared Capitol Holidays automatically add +1 patch-up day to your 20-day SPES calendar.' },
        { id: 'excuse_tray', name: 'Excuse Letter Tray', shape: 'folder', color: 0x4f46e5, pos: [1.48, 0.83, 0.18], p2d: [74, 43], tip: 'Submit valid excuse letters promptly so approved absences grant a make-up workday.' },
        { id: 'journal_book', name: 'Daily Work Journal', shape: 'book', color: 0x047857, pos: [-1.32, 0.84, 1.62], p2d: [29, 49], tip: 'Write clear daily task logs and attach workplace photos to earn Admin merit points.' },
        { id: 'toner_box', name: 'Printer Toner Box', shape: 'crate', color: 0x1e293b, pos: [0.42, 0.24, -2.35], p2d: [82, 19], tip: 'Keep spare supplies neatly labeled and stored off busy walkways.' },
        { id: 'first_aid', name: 'Office First-Aid Kit', shape: 'medkit', color: 0xdc2626, pos: [-0.88, 1.32, -2.62], p2d: [57, 11], tip: 'Know where the office First-Aid Kit is located in case of minor cuts or emergencies.' }
      ]
    },
    {
      id: 5, week: 3, days: 'Days 11–15', mode: 'hazard', modeLabel: 'Office Hazards',
      title: 'Cubicle Cyber & Desk Hygiene', photo: 'img/offices/week3.jpg',
      accent: 0x06b6d4, wallColor: 0xf1f5f9, floorColor: 0xd9dce0,
      brief: 'Inspect all 6 modular cubicles in Week 3 to spot 5 digital security and desk safety mistakes.',
      items: [
        { id: 'phish_screen', name: 'Phishing Email Screen', shape: 'screen', color: 0xea580c, pos: [1.38, 0.96, 1.65], p2d: [65, 55], tip: 'Never click suspicious links or enter SPES credentials on unofficial websites.' },
        { id: 'loose_usb', name: 'Unknown Flash Drive', shape: 'usb', color: 0xbe123c, pos: [-1.18, 0.83, 0.18], p2d: [42, 36], tip: 'Never plug unknown USB drives into Capitol computers — they may carry malware.' },
        { id: 'overload_strip', name: 'Overloaded Power Strip', shape: 'cable', color: 0xb91c1c, pos: [0.02, 0.05, 0.65], p2d: [48, 69], tip: 'Avoid daisy-chaining power strips in walkways; overloaded outlets can cause electrical fires.' },
        { id: 'messy_stack', name: 'Leaning Folder Stack', shape: 'crate', color: 0xd97706, pos: [-2.58, 1.22, 0.85], p2d: [14, 47], tip: 'Keep stacks low and balanced so heavy binders cannot fall on coworkers.' },
        { id: 'spray_bottle', name: 'Unlabeled Chemical Spray', shape: 'cup', color: 0x65a30d, pos: [1.58, 0.88, -1.58], p2d: [81, 29], tip: 'Store cleaning sprays away from desks and clearly labeled to avoid accidental misuse.' }
      ]
    },
    {
      id: 6, week: 4, days: 'Days 16–20', mode: 'hunt', modeLabel: 'Scavenger Hunt',
      title: 'Executive Corner Workstations', photo: 'img/offices/week4.jpg',
      accent: 0x8b5cf6, wallColor: 0xf8f5ef, floorColor: 0xd8b890,
      brief: 'Search all 4 executive L-desk cubicles in Week 4 to gather your 5 final clearance documents!',
      items: [
        { id: 'report_docx', name: '20-Day Journal Report', shape: 'book', color: 0x2563eb, pos: [-1.12, 0.84, 1.38], p2d: [36, 67], tip: 'Complete all 20 Daily Journals to unlock your official Beneficiary .DOCX Accomplishment export!' },
        { id: 'signed_dtr', name: 'Signed DTR Sheet', shape: 'folder', color: 0x15803d, pos: [1.28, 0.83, 0.98], p2d: [68, 49], tip: 'Ensure your 20-day attendance record is verified before submitting final clearance.' },
        { id: 'spes_cert', name: 'SPES Completion Cert', shape: 'card', color: 0xca8a04, pos: [-1.08, 0.83, -1.18], p2d: [34, 41], tip: 'Finishing your SPES learning milestones unlocks your official digital certificate.' },
        { id: 'eval_form', name: 'Evaluation Form', shape: 'folder', color: 0x7c3aed, pos: [1.38, 0.83, -1.32], p2d: [79, 36], tip: 'Honest stakeholder feedback helps PESO continuously improve the SPES program.' },
        { id: 'clearance_stamp', name: 'Clearance Stamp', shape: 'stamp', color: 0x059669, pos: [-1.62, 0.84, 1.72], p2d: [53, 73], tip: 'Have your office supervisor verify and clear your completed 20-day deployment.' }
      ]
    },
    {
      id: 7, week: 4, days: 'Days 16–20', mode: 'hazard', modeLabel: 'Office Hazards',
      title: 'Final Executive Inspection', photo: 'img/offices/week4.jpg',
      accent: 0xec4899, wallColor: 0xf8f5ef, floorColor: 0xd8b890,
      brief: 'Complete the final Week 4 handover by spotting 5 end-of-duty mistakes hidden across the executive cubicles.',
      items: [
        { id: 'unreturned_key', name: 'Unreturned Office Key', shape: 'key', color: 0xd97706, pos: [1.18, 0.83, 1.48], p2d: [74, 53], tip: 'Always return borrowed office keys, lanyards, and equipment before your final day.' },
        { id: 'left_monitor', name: 'Left-On Dual Monitor', shape: 'screen', color: 0xdb2777, pos: [-1.18, 1.14, 0.92], p2d: [42, 57], tip: 'Log out of all shared office computers and shut down workstations to save energy.' },
        { id: 'unarchived_pis', name: 'Unarchived PIS Stack', shape: 'folder', color: 0xb91c1c, pos: [0.08, 0.05, 2.15], p2d: [82, 82], tip: 'Hand over all beneficiary files to PESO records staff for proper RA 10173 archiving.' },
        { id: 'ink_spill', name: 'Spilled Printer Ink', shape: 'puddle', color: 0x1e1b4b, pos: [-1.82, 0.83, 1.25], p2d: [25, 67], tip: 'Clean work surfaces and restock printer supplies neatly before finishing duty.' },
        { id: 'guest_log', name: 'Unchecked Guest Logbook', shape: 'book', color: 0x0284c7, pos: [1.45, 0.84, -0.95], p2d: [62, 27], tip: 'Review and close out visitor/endorsement logs accurately at the end of your shift.' }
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
          <h2>3D Office Weekly Missions <span class="tag gold">8 Rooms · 100 pts / Room</span></h2>
          <p class="muted">Explore a 360° 3D Capitol office! Find 5 SPES items or fix hazards to earn <b>100 pts per room (+20 pts each)</b>. Wrong click: <b>−5 pts</b> · Hint: <b>−5 pts</b>. Complete each room to unlock the next!</p>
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
    return `Hello, ${first}! Welcome to Week ${rm.week}, 3D Room ${rm.id + 1}: ${rm.title}. ${modeInstr} Here are the mechanics: drag anywhere to rotate the 3D office 360 degrees, scroll or pinch to zoom, and tap or click the target items. You earn plus 20 points per correct item for a total of 100 points per room, minus 5 points for each wrong click, and minus 5 points if you use a hint. Complete all 5 items to unlock the next room. Good luck, ${first}!`;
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
        <div class="o3d-rule"><b>🎯 Goal</b><span>Find all 5 ${rm.mode === 'hazard' ? 'office hazards' : 'SPES items'} (100 pts/room)</span></div>
        <div class="o3d-rule"><b>💡 Hint Penalty</b><span>−5 points per hint used</span></div>
        <div class="o3d-rule ok"><b>⭐ Correct</b><span>+20 points per item found</span></div>
        <div class="o3d-rule bad"><b>⚠️ Wrong Click</b><span>−5 points per wrong item</span></div>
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
      else if (act === 'hint') this.askHintConfirm();
      else if (act === 'hint_confirm') { const m = document.getElementById('o3dHintModal'); if (m) m.remove(); this.triggerHint(); }
      else if (act === 'hint_cancel') { const m = document.getElementById('o3dHintModal'); if (m) m.remove(); }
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

  _dispose3D() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    if (this._onResize) { window.removeEventListener('resize', this._onResize); this._onResize = null; }
    if (this._renderer) { try { this._renderer.dispose(); } catch {} this._renderer = null; }
    this._scene = null; this._camera = null; this._targets = []; this._animating = []; this._hintMesh = null;
  },

  async launchRoom(roomIdx) {
    this.stopVoice();
    this._dispose3D();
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
          <button type="button" class="o3d-pill-btn" data-o3d="hint" title="Highlight one remaining item (−5 points per hint)">💡 Hint (−5)</button>
          <button type="button" class="o3d-pill-btn" data-o3d="reset_cam" title="Reset 3D camera">⟲</button>
        </div>
      </div>

      <div class="o3d-viewport" id="o3dViewport">
        <div class="o3d-loading" id="o3dLoading">Rendering Photorealistic 3D Office…</div>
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

    // Natural realistic scale so items blend authentically among office clutter (harder to spot!)
    g.scale.set(0.76, 0.76, 0.76);
    // Invisible forgiving touch hit-box so once spotted, tapping on mobile or desktop registers cleanly
    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.4, 0.46),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hit.userData.itemId = item.id;
    g.add(hit);
    g.traverse(obj => { obj.userData.itemId = item.id; obj.castShadow = true; });
    g.position.set(item.pos[0], item.pos[1], item.pos[2]);
    return g;
  },

  _makeWoodFloorTex(THREE, baseHex) {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 1024;
    const ctx = c.getContext('2d');
    const col = new THREE.Color(baseHex || 0xf4cfa0);
    ctx.fillStyle = '#' + col.getHexString();
    ctx.fillRect(0, 0, 1024, 1024);
    // Warm realistic oak planks with subtle tonal variation & fine grain
    const planks = 12;
    const pw = 1024 / planks;
    for (let i = 0; i < planks; i++) {
      const shade = (i % 3 === 0) ? 'rgba(139,90,43,0.06)' : (i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(120,70,25,0.03)');
      ctx.fillStyle = shade;
      ctx.fillRect(i * pw, 0, pw, 1024);
      // Wood grain streaks
      ctx.strokeStyle = 'rgba(120,72,28,0.07)';
      ctx.lineWidth = 1.5;
      for (let g = 0; g < 18; g++) {
        const gx = i * pw + ((g * 19 + i * 11) % Math.floor(pw));
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.bezierCurveTo(gx + 3, 340, gx - 3, 680, gx, 1024);
        ctx.stroke();
      }
      // Crisp plank seam
      ctx.fillStyle = 'rgba(92,54,20,0.16)';
      ctx.fillRect(i * pw, 0, 2, 1024);
      const jointY = ((i * 257) % 720) + 120;
      ctx.fillRect(i * pw, jointY, pw, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 8;
    return tex;
  },

  _makeTileFloorTex(THREE) {
    // Realistic 60x60cm architectural light-gray matte ceramic office tiles with subtle stone veining (Week 3 Photo 3)
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 1024;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#d6d9de';
    ctx.fillRect(0, 0, 1024, 1024);
    const n = 8, s = 1024 / n;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const v = ((x * 17 + y * 31) % 7) - 3;
        ctx.fillStyle = `rgb(${214 + v},${217 + v},${222 + v})`;
        ctx.fillRect(x * s + 2, y * s + 2, s - 4, s - 4);
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.fillRect(x * s + 4, y * s + 4, s - 8, 6);
        ctx.strokeStyle = 'rgba(148,163,184,0.38)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x * s + 1, y * s + 1, s - 2, s - 2);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 8;
    return tex;
  },

  _makeOakFurnitureTex(THREE, hex) {
    // Realistic fine natural oak veneer grain for desks, tables, bookcases & benches
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    const col = new THREE.Color(hex || 0xd6ad7c);
    ctx.fillStyle = '#' + col.getHexString();
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 95; i++) {
      const y = (i / 95) * 512;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(92,52,18,0.12)' : 'rgba(255,244,225,0.09)';
      ctx.lineWidth = 1 + (i % 3);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(170, y + Math.sin(i) * 5, 340, y - Math.cos(i) * 5, 512, y);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 8;
    return tex;
  },

  _makeFabricTex(THREE, hex) {
    // Realistic finely woven acoustic linen/felt texture for cubicle partitions, benches & lounge sofas
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    const col = new THREE.Color(hex || 0xe6dfd0);
    ctx.fillStyle = '#' + col.getHexString();
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = 'rgba(0,0,0,0.045)';
    for (let y = 0; y < 256; y += 4) ctx.fillRect(0, y, 256, 1);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    for (let x = 0; x < 256; x += 4) ctx.fillRect(x, 0, 1, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
  },

  _makeWallPlasterTex(THREE, hex) {
    // Soft architectural plaster wall with natural ambient occlusion gradient near floor & ceiling
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    const col = new THREE.Color(hex || 0xf6f2ea);
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#' + col.clone().multiplyScalar(0.95).getHexString());
    g.addColorStop(0.18, '#' + col.getHexString());
    g.addColorStop(0.84, '#' + col.getHexString());
    g.addColorStop(1, '#' + col.clone().multiplyScalar(0.89).getHexString());
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  },

  _makeSkylineWindowTex(THREE) {
    // Sunlit city skyline & clouds through panoramic glass windows (Week 2 & Week 3 Photos)
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    const sky = ctx.createLinearGradient(0, 0, 0, 512);
    sky.addColorStop(0, '#c7e2f8');
    sky.addColorStop(0.55, '#eef6fc');
    sky.addColorStop(1, '#dce5ee');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 512);
    // Soft clouds
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (const [cx, cy, rx, ry] of [[120, 90, 90, 26], [360, 120, 110, 30], [230, 65, 80, 20]]) {
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Distant skyscrapers
    const bldgs = [[20, 240, 52, 272, '#9fb6cc'], [82, 190, 64, 322, '#8da7c0'], [155, 145, 58, 367, '#7c9ab6'], [225, 220, 70, 292, '#a7bcd0'], [308, 175, 62, 337, '#89a3bc'], [382, 210, 55, 302, '#9bb2c8'], [446, 250, 54, 262, '#adc0d2']];
    for (const [bx, by, bw, bh, bc] of bldgs) {
      ctx.fillStyle = bc;
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      for (let wy = by + 10; wy < 490; wy += 16) ctx.fillRect(bx + 6, wy, bw - 12, 6);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  },

  _makeGardenWindowTex(THREE) {
    // Sunlit green leafy trees & brick building outside tall black-framed windows (Week 4 Photo 4)
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    const sky = ctx.createLinearGradient(0, 0, 0, 512);
    sky.addColorStop(0, '#dbeafe');
    sky.addColorStop(0.5, '#f1f5f9');
    sky.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 512, 512);
    // Warm brick building facade in background
    ctx.fillStyle = '#9b8d84';
    ctx.fillRect(190, 120, 322, 392);
    ctx.fillStyle = '#475569';
    for (let r = 0; r < 4; r++) for (let col = 0; col < 3; col++) ctx.fillRect(220 + col * 92, 160 + r * 86, 52, 62);
    // Lush sunlit green tree foliage
    for (let i = 0; i < 42; i++) {
      ctx.fillStyle = i % 3 === 0 ? '#2e6f3e' : (i % 2 === 0 ? '#4d8b47' : '#74a857');
      const lx = ((i * 53) % 440) + 20, ly = ((i * 41) % 320) + 15;
      ctx.beginPath(); ctx.arc(lx, ly, 36 + (i % 24), 0, Math.PI * 2); ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  },

  _makeCurtainTex(THREE) {
    // Soft sunlit sheer pleated white curtain folds (Week 1 Photo 1)
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    for (let x = 0; x < 512; x++) {
      const wave = Math.sin((x / 512) * Math.PI * 26) * 0.5 + 0.5;
      const v = Math.round(234 + wave * 21);
      ctx.fillStyle = `rgb(${v},${v},${v - 2})`;
      ctx.fillRect(x, 0, 1, 512);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  },

  _makeStripedGlassTex(THREE) {
    // Horizontal frosted louver stripe glass for Week 3 modular cubicles (Photo 3)
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(235,244,252,0.55)';
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = 'rgba(71,85,105,0.45)';
    for (let y = 8; y < 120; y += 14) ctx.fillRect(0, y, 256, 5);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  },

  _makeAbstractArtTex(THREE, variant) {
    // Rich modern gallery abstract canvases matching Photo 4 back wall
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    const palettes = [
      ['#f3ead8', '#b91c1c', '#d97706', '#1e293b', '#84cc16'],
      ['#1e293b', '#dc2626', '#f59e0b', '#2563eb', '#f8fafc'],
      ['#dce8c6', '#65a30d', '#a16207', '#4d7c0f', '#fef08a']
    ];
    const pal = palettes[variant % palettes.length];
    ctx.fillStyle = pal[0]; ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = pal[(i % (pal.length - 1)) + 1];
      ctx.globalAlpha = 0.78;
      ctx.save();
      ctx.translate((i * 47) % 220 + 18, (i * 61) % 220 + 18);
      ctx.rotate(((i * 31) % 90) * Math.PI / 180);
      if (i % 3 === 0) { ctx.beginPath(); ctx.arc(0, 0, 26 + (i % 24), 0, Math.PI * 2); ctx.fill(); }
      else ctx.fillRect(-35, -18, 70 + (i % 30), 36 + (i % 24));
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  },

  _makeScreenTex(THREE) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 320;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 512, 320);
    grad.addColorStop(0, '#0c4a6e');
    grad.addColorStop(1, '#0284c7');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 320);
    // Mini SPES Hub dashboard UI inside monitor screen
    ctx.fillStyle = 'rgba(15,23,42,0.55)';
    ctx.fillRect(0, 0, 96, 320);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(16, 22, 64, 14);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let i = 0; i < 6; i++) ctx.fillRect(16, 54 + i * 28, 56, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(116, 24, 180, 74);
    ctx.fillRect(312, 24, 180, 74);
    ctx.fillRect(116, 114, 376, 182);
    ctx.fillStyle = '#38bdf8';
    for (let b = 0; b < 7; b++) {
      const bh = 36 + ((b * 37) % 90);
      ctx.fillRect(142 + b * 48, 276 - bh, 26, bh);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  },

  _makeEnvMap(THREE, renderer) {
    // Procedural physical studio softbox environment for realistic metal & glass reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0xeef2f7);
    const panelMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const warmMat = new THREE.MeshBasicMaterial({ color: 0xfff3dc });
    const coolMat = new THREE.MeshBasicMaterial({ color: 0xdbeafe });
    const topPanel = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), panelMat);
    topPanel.position.set(0, 8, 0); topPanel.rotation.x = Math.PI / 2;
    const leftPanel = new THREE.Mesh(new THREE.PlaneGeometry(12, 8), warmMat);
    leftPanel.position.set(-9, 3, 2); leftPanel.rotation.y = Math.PI / 2;
    const rightPanel = new THREE.Mesh(new THREE.PlaneGeometry(12, 8), coolMat);
    rightPanel.position.set(9, 3, -2); rightPanel.rotation.y = -Math.PI / 2;
    envScene.add(topPanel, leftPanel, rightPanel);
    const rt = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    return rt.texture;
  },

  _buildScene(THREE, rm) {
    const vp = document.getElementById('o3dViewport');
    if (!vp) return;
    const w = vp.clientWidth || window.innerWidth;
    const h = vp.clientHeight || (window.innerHeight - 130);

    // 4K-Crisp Physically-Based Studio Renderer (ACES Filmic Tone Mapping + PMREM Reflections)
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xe4e9f2);
    const camera = new THREE.PerspectiveCamera(35, w / h, 0.1, 80);
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    vp.appendChild(renderer.domElement);

    scene.environment = this._makeEnvMap(THREE, renderer);

    this._scene = scene;
    this._camera = camera;
    this._renderer = renderer;

    // Physical Studio Lighting + 2048x2048 Ultra-Crisp Soft Shadows
    scene.add(new THREE.HemisphereLight(0xffffff, 0xd8dee9, 0.72));
    const sun = new THREE.DirectionalLight(0xfff8ee, 1.35);
    sun.position.set(7.5, 12, 6.5);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 30;
    sun.shadow.camera.left = -5.8; sun.shadow.camera.right = 5.8;
    sun.shadow.camera.top = 5.8; sun.shadow.camera.bottom = -5.8;
    sun.shadow.bias = -0.0003;
    sun.shadow.radius = 2.4;
    scene.add(sun);
    const rimLight = new THREE.DirectionalLight(0xc7d2fe, 0.42);
    rimLight.position.set(-7, 6, -5);
    scene.add(rimLight);

    // Studio Ground Shadow Catcher beneath the diorama plinth
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 24),
      new THREE.ShadowMaterial({ opacity: 0.18 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.55;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    // Physically-Based Architectural Materials (PBR) with High-Res Procedural Wood, Tile, Fabric & Window Textures
    const floorTex = rm.week === 3 ? this._makeTileFloorTex(THREE) : this._makeWoodFloorTex(THREE, rm.floorColor || 0xd6b48a);
    const oakTex = this._makeOakFurnitureTex(THREE, 0xcfa26e);
    const oakLightTex = this._makeOakFurnitureTex(THREE, 0xdec096);
    const fabricTex = this._makeFabricTex(THREE, 0xd8dce2);
    const creamTex = this._makeFabricTex(THREE, 0xe7dfd0);
    const wallTex = this._makeWallPlasterTex(THREE, rm.wallColor || 0xf6f3ee);
    const screenTex = this._makeScreenTex(THREE);

    const mWhite = new THREE.MeshStandardMaterial({ color: 0xfafaf9, roughness: 0.34, metalness: 0.03 });
    const mWall = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.86, metalness: 0.0 });
    const mWallRim = new THREE.MeshStandardMaterial({ color: 0xd6dce4, roughness: 0.52 });
    const mFloor = new THREE.MeshStandardMaterial({ map: floorTex, roughness: rm.week === 3 ? 0.24 : 0.36, metalness: rm.week === 3 ? 0.08 : 0.04 });
    const mPlinthTrim = new THREE.MeshStandardMaterial({ color: 0x3f4a5a, roughness: 0.42, metalness: 0.25 });
    const mOrange = new THREE.MeshStandardMaterial({ color: 0xc26138, roughness: 0.65, metalness: 0.02 });
    const mSlate = new THREE.MeshStandardMaterial({ color: 0x2a3442, roughness: 0.44, metalness: 0.24 });
    const mDark = new THREE.MeshStandardMaterial({ color: 0x18202c, roughness: 0.36, metalness: 0.28 });
    const mScreen = new THREE.MeshStandardMaterial({ map: screenTex, emissive: 0x0ea5e9, emissiveMap: screenTex, emissiveIntensity: 0.45, roughness: 0.12, metalness: 0.1 });
    const mGlass = new THREE.MeshPhysicalMaterial({ color: 0xf8fbff, roughness: 0.05, metalness: 0.05, transmission: 0.4, clearcoat: 1.0 });
    const mSilver = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.88 });
    const mPot = new THREE.MeshStandardMaterial({ color: 0xb85d28, roughness: 0.72, metalness: 0.02 });
    const mSoil = new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.95 });
    const mLeaf = new THREE.MeshStandardMaterial({ color: 0x2f7d41, roughness: 0.48, metalness: 0.02 });
    const mLeafDark = new THREE.MeshStandardMaterial({ color: 0x1e5c2d, roughness: 0.52, metalness: 0.02 });
    const mTrunk = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.88 });

    const box = (gw, gh, gd, mat, x, y, z, shadow = true) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(gw, gh, gd), mat);
      m.position.set(x, y, z);
      if (shadow) { m.castShadow = true; m.receiveShadow = true; }
      scene.add(m);
      return m;
    };

    // Helper: Realistic Curved-Bezel Monitor + Brushed Aluminum Stand + Detailed Keyboard & Mouse
    const addMonitor = (x, y, z, rotY = 0) => {
      const g = new THREE.Group();
      const scr = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.42, 0.032), mDark);
      scr.position.set(0, 0.35, 0); scr.castShadow = true;
      const glow = new THREE.Mesh(new THREE.BoxGeometry(0.63, 0.37, 0.036), mScreen);
      glow.position.set(0, 0.35, 0.003);
      const chin = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.025, 0.034), mSilver);
      chin.position.set(0, 0.145, 0.002);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.16, 12), mSilver);
      neck.position.set(0, 0.08, -0.025);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.016, 0.17), mSilver);
      foot.position.set(0, 0.008, 0); foot.castShadow = true;
      const kb = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.018, 0.14), mDark);
      kb.position.set(0, 0.009, 0.23); kb.castShadow = true;
      const keys = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.022, 0.105), mSlate);
      keys.position.set(0, 0.011, 0.23);
      const ms = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 8), mDark);
      ms.scale.set(0.8, 0.45, 1.3); ms.position.set(0.28, 0.018, 0.23);
      g.add(scr, glow, chin, neck, foot, kb, keys, ms);
      g.position.set(x, y, z);
      g.rotation.y = rotY;
      scene.add(g);
    };

    // Helper: Realistic Ergonomic Swivel Chair with 5-Star Caster Base
    const addChair = (x, z, rotY = 0) => {
      const g = new THREE.Group();
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.09, 0.56), mDark);
      seat.position.set(0, 0.52, 0); seat.castShadow = true;
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.68, 0.08), mSlate);
      back.position.set(0, 0.88, -0.25); back.rotation.x = -0.08; back.castShadow = true;
      const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.07), mDark);
      headrest.position.set(0, 1.28, -0.28); headrest.castShadow = true;
      const armL = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.22, 0.38), mDark);
      armL.position.set(-0.31, 0.66, -0.02);
      const armR = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.22, 0.38), mDark);
      armR.position.set(0.31, 0.66, -0.02);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 0.44, 14), mSilver);
      pole.position.set(0, 0.27, 0);
      g.add(seat, back, headrest, armL, armR, pole);
      // 5-star caster legs + wheels
      for (let i = 0; i < 5; i++) {
        const ang = (i / 5) * Math.PI * 2;
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.032, 0.042), mDark);
        leg.position.set(Math.cos(ang) * 0.15, 0.06, Math.sin(ang) * 0.15);
        leg.rotation.y = -ang;
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.028, 10), mDark);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(Math.cos(ang) * 0.29, 0.032, Math.sin(ang) * 0.29);
        g.add(leg, wheel);
      }
      g.position.set(x, 0, z);
      g.rotation.y = rotY;
      scene.add(g);
    };

    // Helper: Lush Multi-Layered Realistic Potted Plant
    const addPlant = (x, y, z, scale = 1, darkPot = false) => {
      const g = new THREE.Group();
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.21 * scale, 0.16 * scale, 0.3 * scale, 16), darkPot ? mSlate : mPot);
      pot.position.y = 0.15 * scale; pot.castShadow = true; pot.receiveShadow = true;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.225 * scale, 0.215 * scale, 0.04 * scale, 16), darkPot ? mSlate : mPot);
      rim.position.y = 0.29 * scale;
      const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.19 * scale, 0.19 * scale, 0.02 * scale, 14), mSoil);
      soil.position.y = 0.295 * scale;
      g.add(pot, rim, soil);
      for (let layer = 0; layer < 2; layer++) {
        const cnt = layer === 0 ? 7 : 5;
        for (let i = 0; i < cnt; i++) {
          const ang = (i / cnt) * Math.PI * 2 + layer * 0.45;
          const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.085 * scale, (0.44 - layer * 0.08) * scale, 6), (i + layer) % 2 ? mLeaf : mLeafDark);
          leaf.scale.set(1.2, 1, 0.35);
          leaf.position.set(Math.cos(ang) * (0.11 - layer * 0.04) * scale, (0.43 + layer * 0.09) * scale, Math.sin(ang) * (0.11 - layer * 0.04) * scale);
          leaf.rotation.z = -Math.cos(ang) * (0.62 - layer * 0.25);
          leaf.rotation.x = Math.sin(ang) * (0.62 - layer * 0.25);
          leaf.castShadow = true;
          g.add(leaf);
        }
      }
      g.position.set(x, y, z);
      scene.add(g);
    };

    // 1. Sleek Architectural Studio Base Plinth + Photorealistic Floor (Oak Planks or Gray Ceramic Tiles)
    box(6.4, 0.36, 6.4, mDark, 0, -0.24, 0);
    box(6.44, 0.05, 6.44, mPlinthTrim, 0, -0.04, 0);
    box(6.2, 0.06, 6.2, mFloor, 0, 0.0, 0);

    // 2. Architectural Plaster Cutaway Corner Walls + Baseboard Molding
    box(0.2, 3.0, 6.4, mWall, -3.1, 1.48, 0);
    box(6.4, 3.0, 0.2, mWall, 0, 1.48, -3.1);
    box(0.22, 0.05, 6.42, mWallRim, -3.1, 3.0, 0, false);
    box(6.42, 0.05, 0.22, mWallRim, 0, 3.0, -3.1, false);
    box(0.04, 0.14, 6.2, mWhite, -2.99, 0.09, 0, false);
    box(6.2, 0.14, 0.04, mWhite, 0, 0.09, -2.99, false);

    // Photorealistic Wood-Grain, Woven Fabric, Curtain & Window PBR Materials
    const mOak = new THREE.MeshStandardMaterial({ map: oakTex, roughness: 0.44, metalness: 0.03 });
    const mOakLight = new THREE.MeshStandardMaterial({ map: oakLightTex, roughness: 0.4, metalness: 0.03 });
    const mFabric = new THREE.MeshStandardMaterial({ map: fabricTex, roughness: 0.88 });
    const mCream = new THREE.MeshStandardMaterial({ map: creamTex, roughness: 0.86 });
    const mCurtain = new THREE.MeshStandardMaterial({ map: this._makeCurtainTex(THREE), emissive: 0xfffdf7, emissiveIntensity: 0.22, roughness: 0.92 });
    const mSkyWin = new THREE.MeshStandardMaterial({ map: this._makeSkylineWindowTex(THREE), emissive: 0xeef6ff, emissiveMap: this._makeSkylineWindowTex(THREE), emissiveIntensity: 0.35, roughness: 0.12 });
    const mGardenWin = new THREE.MeshStandardMaterial({ map: this._makeGardenWindowTex(THREE), emissive: 0xf4f9f4, emissiveMap: this._makeGardenWindowTex(THREE), emissiveIntensity: 0.28, roughness: 0.14 });
    const mStripeGlass = new THREE.MeshStandardMaterial({ map: this._makeStripedGlassTex(THREE), transparent: true, opacity: 0.86, roughness: 0.18 });
    const mLedStrip = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfffbeb, emissiveIntensity: 0.95 });
    const mTeal = new THREE.MeshStandardMaterial({ color: 0x2f6f83, roughness: 0.72 });
    const mCarpet = new THREE.MeshStandardMaterial({ map: this._makeFabricTex(THREE, 0xb8c0ca), roughness: 0.94 });
    const addLaptop = (x, y, z, rotY = 0) => {
      const g = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.018, 0.25), mSilver);
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.015), mSilver);
      lid.position.set(0, 0.12, -0.12); lid.rotation.x = -0.22;
      const scr = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.21, 0.018), mScreen);
      scr.position.set(0, 0.12, -0.118); scr.rotation.x = -0.22;
      g.add(base, lid, scr); g.position.set(x, y, z); g.rotation.y = rotY;
      scene.add(g);
    };

    if (rm.week === 1) {
      // === WEEK 1 MODEL (Photo 1): Photorealistic Oak Conference & Study Library ===
      // Floor-to-ceiling backlit sheer pleated white curtains on Left Wall
      box(0.07, 2.86, 5.5, mCurtain, -2.96, 1.48, 0.1, false);
      box(0.1, 2.86, 0.48, mCream, -2.93, 1.48, -2.55, false); // Side beige drape accent
      box(0.12, 0.12, 6.1, mWhite, -2.94, 2.94, 0, false); // Recessed curtain pelmet box
      // Tall Grid-Cubby Oak Wall Bookcase on Back Wall (3x4 cubbies stocked with books & vases)
      box(3.4, 2.55, 0.45, mOak, 0.85, 1.3, -2.76);
      for (let r = 0; r < 4; r++) box(3.36, 0.05, 0.48, mOakLight, 0.85, 0.35 + r * 0.62, -2.74);
      for (let c = 0; c <= 5; c++) box(0.05, 2.52, 0.48, mOakLight, -0.82 + c * 0.66, 1.3, -2.74);
      const bCols = [0x1e293b, 0x3b82f6, 0xd97706, 0x10b981, 0xf8fafc, 0x64748b];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 5; c++) {
          const bm = new THREE.MeshStandardMaterial({ color: bCols[(r * 5 + c) % bCols.length], roughness: 0.5 });
          box(0.24, 0.28, 0.22, bm, -0.5 + c * 0.66, 0.52 + r * 0.62, -2.7);
        }
      }
      // Long Warm Oak Center Conference Table + Front Storage Cubby
      box(1.55, 0.08, 3.65, mOakLight, 0.05, 0.78, 0.15);
      box(1.18, 0.72, 0.75, mOak, 0.05, 0.38, 1.55); // Front oak cabinet + open book cubby
      box(0.12, 0.72, 0.12, mOak, -0.58, 0.38, -1.45);
      box(0.12, 0.72, 0.12, mOak, 0.68, 0.38, -1.45);
      // 3 Sleek Wooden Armchairs on Left Side
      for (const cz of [-1.05, 0.15, 1.35]) {
        box(0.56, 0.08, 0.54, mFabric, -1.08, 0.46, cz);
        box(0.06, 0.34, 0.54, mOak, -1.36, 0.62, cz);
        box(0.56, 0.06, 0.06, mOak, -1.08, 0.64, cz - 0.25);
        box(0.56, 0.06, 0.06, mOak, -1.08, 0.64, cz + 0.25);
        box(0.06, 0.44, 0.06, mOak, -1.32, 0.22, cz - 0.23);
        box(0.06, 0.44, 0.06, mOak, -1.32, 0.22, cz + 0.23);
        box(0.06, 0.44, 0.06, mOak, -0.84, 0.22, cz - 0.23);
        box(0.06, 0.44, 0.06, mOak, -0.84, 0.22, cz + 0.23);
      }
      // 2 Padded Light-Gray Oak Bench Sofas on Right Side
      for (const bz of [-0.72, 0.92]) {
        box(0.68, 0.1, 1.48, mFabric, 1.25, 0.46, bz);
        box(0.1, 0.44, 1.48, mFabric, 1.58, 0.72, bz);
        box(0.08, 0.42, 0.08, mOak, 0.96, 0.21, bz - 0.66);
        box(0.08, 0.42, 0.08, mOak, 0.96, 0.21, bz + 0.66);
        box(0.08, 0.42, 0.08, mOak, 1.54, 0.21, bz - 0.66);
        box(0.08, 0.42, 0.08, mOak, 1.54, 0.21, bz + 0.66);
      }
      // Laptops on table + delicate corner leafy plant
      addLaptop(-0.42, 0.83, -1.35, 0.3);
      addLaptop(0.45, 0.83, 0.55, -0.4);
      addPlant(-1.95, 0.03, -2.35, 1.25, true);
    } else if (rm.week === 2) {
      // === WEEK 2 MODEL (Photo 2): Photorealistic Co-Working & Presentation Lounge ===
      // Floor-to-ceiling Panoramic City Skyline Glass Windows + Side Sheer Curtains
      for (let w = 0; w < 4; w++) {
        box(0.76, 2.6, 0.08, mSlate, -2.45 + w * 0.82, 1.44, -2.98, false);
        box(0.68, 2.48, 0.09, mSkyWin, -2.45 + w * 0.82, 1.44, -2.97, false);
      }
      box(0.32, 2.75, 0.12, mCurtain, -2.88, 1.45, -2.9, false);
      // Floating White Acoustic Ceiling Clouds + Linear LED Light Strips (matching Photo 2 ceiling!)
      for (const [ax, az] of [[-1.5, -1.2], [1.2, -1.2], [-1.5, 1.2], [1.2, 1.2]]) {
        box(2.1, 0.05, 1.4, mWhite, ax, 2.96, az, false);
      }
      box(5.6, 0.03, 0.06, mLedStrip, 0, 2.92, -1.2, false);
      box(5.6, 0.03, 0.06, mLedStrip, 0, 2.92, 1.2, false);
      // Large Presentation TV on rolling stand + Whiteboard + Acoustic Divider
      box(1.45, 0.88, 0.07, mDark, 1.05, 1.72, -2.62);
      box(1.36, 0.78, 0.08, mScreen, 1.05, 1.72, -2.6);
      box(0.12, 1.25, 0.12, mDark, 1.05, 0.65, -2.65);
      box(0.95, 1.25, 0.06, mWhite, 0.0, 1.45, -2.45); // Whiteboard
      box(0.08, 1.75, 0.95, mFabric, -2.94, 1.2, -0.8); // Left wall shelf accent
      // Gray Lounge Rugs
      box(2.8, 0.02, 2.2, mCarpet, 1.2, 0.035, 1.15, false);
      // Foreground & Mid-ground Collaborative Oak Work Tables with Laptops & Beige Chairs
      for (const [tx, tz, tw, td] of [[-1.15, 1.35, 1.95, 1.25], [-1.35, -0.75, 1.75, 0.95]]) {
        box(tw, 0.06, td, mOakLight, tx, 0.78, tz);
        box(0.05, 0.76, 0.05, mDark, tx - tw / 2 + 0.08, 0.39, tz - td / 2 + 0.08);
        box(0.05, 0.76, 0.05, mDark, tx + tw / 2 - 0.08, 0.39, tz - td / 2 + 0.08);
        box(0.05, 0.76, 0.05, mDark, tx - tw / 2 + 0.08, 0.39, tz + td / 2 - 0.08);
        box(0.05, 0.76, 0.05, mDark, tx + tw / 2 - 0.08, 0.39, tz + td / 2 - 0.08);
        addLaptop(tx - 0.45, 0.82, tz - 0.12, 0.15);
        addLaptop(tx + 0.38, 0.82, tz + 0.12, Math.PI - 0.15);
      }
      for (const [cx, cz] of [[-1.65, 2.2], [-0.75, 2.2], [-1.65, 0.45], [-0.75, 0.45], [-1.85, -1.45]]) {
        box(0.44, 0.06, 0.44, mCream, cx, 0.45, cz);
        box(0.44, 0.38, 0.06, mCream, cx, 0.66, cz + 0.2);
      }
      // Right-Side Coffee Pantry Bar Counter + 3 Wooden Barstools
      box(0.75, 1.0, 2.45, mOakLight, 2.25, 0.52, -0.25);
      box(0.32, 0.34, 0.28, mDark, 2.4, 1.18, -0.95); // Espresso machine
      for (const sz of [-0.95, -0.25, 0.45]) {
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.05, 16), mOak);
        st.position.set(1.58, 0.68, sz); st.castShadow = true; scene.add(st);
        const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.66, 10), mDark);
        lg.position.set(1.58, 0.33, sz); scene.add(lg);
      }
      // Curved Lounge Sofa + Round Wood Coffee Table + Terracotta & Teal Ottomans
      box(0.85, 0.45, 1.65, mFabric, 2.35, 0.25, 1.85);
      box(0.24, 0.42, 1.65, mFabric, 2.68, 0.62, 1.85);
      const cTbl = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.06, 24), mOakLight);
      cTbl.position.set(1.35, 0.46, 1.25); cTbl.castShadow = true; scene.add(cTbl);
      const cBase = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.44, 16), mOak);
      cBase.position.set(1.35, 0.22, 1.25); scene.add(cBase);
      for (const [ox, oz, om] of [[0.75, 0.55, mOrange], [1.15, 0.25, mTeal], [0.55, -1.25, mOrange]]) {
        const ot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.36, 18), om);
        ot.position.set(ox, 0.19, oz); ot.castShadow = true; scene.add(ot);
      }
      addPlant(-2.55, 0.03, -2.25, 1.15, true);
      addPlant(-0.85, 0.03, -2.25, 1.05, true);
    } else if (rm.week === 3) {
      // === WEEK 3 MODEL (Photo 3): Photorealistic Light-Oak Modular Cubicle Suite ===
      // Back-Right Panoramic City Window + Left Glass Conference Partition Wall
      box(2.35, 1.35, 0.08, mDark, 1.55, 2.15, -2.98, false);
      box(2.22, 1.22, 0.09, mSkyWin, 1.55, 2.15, -2.97, false);
      for (let gp = 0; gp < 3; gp++) {
        box(0.06, 2.85, 1.85, mGlass, -2.96, 1.45, -1.8 + gp * 1.9, false);
        box(0.09, 2.85, 0.06, mDark, -2.95, 1.45, -2.72 + gp * 1.9, false);
      }
      // Back-Wall Light-Oak Storage Cabinets & Bench
      box(2.2, 1.25, 0.55, mOakLight, -1.25, 0.65, -2.72);
      box(1.9, 0.48, 0.55, mWhite, 1.25, 0.26, -2.72);
      // Outer Long Light-Oak Credenza Storage Walls (Left & Right)
      box(0.55, 1.15, 4.95, mOakLight, -2.62, 0.6, 0.15);
      box(0.45, 1.15, 4.95, mOakLight, 2.68, 0.6, 0.15);
      // 2 Facing Rows of 3 Modular Oak Cubicles (6 Workstations with Striped Frosted Glass Partition Tops!)
      for (const rowX of [-1.45, 1.45]) {
        for (const cz of [-1.55, 0.15, 1.75]) {
          // Desk + Pedestal Drawer
          box(1.55, 0.06, 0.92, mOakLight, rowX, 0.78, cz);
          box(0.45, 0.72, 0.55, mWhite, rowX + (rowX < 0 ? 0.52 : -0.52), 0.38, cz + 0.15);
          // Partition wall + striped frosted glass top strip
          box(1.62, 0.85, 0.07, mOak, rowX, 0.45, cz - 0.48);
          box(1.62, 0.34, 0.05, mStripeGlass, rowX, 1.05, cz - 0.48);
          box(1.64, 0.04, 0.08, mDark, rowX, 1.24, cz - 0.48);
          addLaptop(rowX, 0.82, cz - 0.1, 0);
          addChair(rowX + (rowX < 0 ? -0.05 : 0.05), cz + 0.52, Math.PI);
        }
      }
      addPlant(2.55, 0.03, -2.55, 0.95, true);
    } else {
      // === WEEK 4 MODEL (Photo 4): Photorealistic Executive Corner-Desk Cubicle Floor ===
      // 3 Tall Black-Framed Paned Windows with Sunlit Trees Outside + Warm Wall Sconces
      for (const wz of [-1.85, 0.0, 1.85]) {
        box(0.08, 2.38, 1.22, mDark, -2.98, 1.5, wz, false);
        box(0.09, 2.22, 1.08, mGardenWin, -2.97, 1.5, wz, false);
        box(0.11, 0.05, 1.1, mDark, -2.96, 1.5, wz, false); // Window muntin bar
      }
      for (const sz of [-0.92, 0.92]) {
        box(0.12, 0.18, 0.22, mLedStrip, -2.94, 1.95, sz, false); // Warm architectural wall sconce
      }
      // 3 Richly Painted Modern Abstract Art Canvases on Back Wall
      for (let a = 0; a < 3; a++) {
        const am = new THREE.MeshStandardMaterial({ map: this._makeAbstractArtTex(THREE, a), roughness: 0.62 });
        box(0.95, 0.88, 0.06, mDark, -0.3 + a * 1.15, 2.15, -2.97, false);
        box(0.88, 0.8, 0.07, am, -0.3 + a * 1.15, 2.15, -2.96, false);
      }
      // 4 Cream-Fabric Black-Trimmed Executive Corner L-Cubicles with Dual Monitors & Printers
      for (const [cx, cz] of [[-1.15, 1.15], [1.25, 1.15], [-1.15, -1.25], [1.25, -1.25]]) {
        // Cream fabric walls with black trim
        box(2.15, 1.25, 0.08, mCream, cx, 0.65, cz - 0.95);
        box(2.17, 0.06, 0.1, mDark, cx, 1.29, cz - 0.95);
        box(0.08, 1.25, 1.95, mCream, cx - 1.05, 0.65, cz);
        box(0.1, 0.06, 1.97, mDark, cx - 1.05, 1.29, cz);
        // L-shaped warm oak corner desk + dark drawer
        box(1.95, 0.06, 0.72, mOak, cx, 0.78, cz - 0.52);
        box(0.72, 0.06, 1.8, mOak, cx - 0.62, 0.78, cz + 0.02);
        box(0.55, 0.72, 0.52, mDark, cx - 0.68, 0.38, cz + 0.68);
        // Dual Monitors angled in corner + white desktop printer + office phone + rolling chair
        addMonitor(cx - 0.35, 0.81, cz - 0.48, 0.25);
        addMonitor(cx + 0.35, 0.81, cz - 0.48, -0.25);
        box(0.38, 0.22, 0.32, mWhite, cx - 0.72, 0.92, cz + 0.42); // Desk printer
        box(0.22, 0.09, 0.2, mSlate, cx + 0.62, 0.85, cz - 0.42);  // Office telephone
        addChair(cx + 0.05, cz + 0.32, Math.PI);
      }
    }

    // === REALISTIC OFFICE CLUTTER & DECOY PROPS (65+ items per room to make searching genuinely challenging!) ===
    const clutterCols = [0x334155, 0x475569, 0x64748b, 0x78716c, 0x92400e, 0x1e3a8a, 0x14532d, 0x7c2d12, 0xfef3c7, 0xe2e8f0, 0x0f172a, 0x6b21a8, 0xb45309, 0x0f766e];
    const cMats = clutterCols.map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.58, metalness: 0.08 }));
    const mPaper = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });
    const mWater = new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, roughness: 0.08, transmission: 0.55, transparent: true, opacity: 0.82 });
    const mSticky = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.7 });
    const mCardboard = new THREE.MeshStandardMaterial({ color: 0xb08968, roughness: 0.88 });

    const addBookStack = (x, y, z, n = 3, seed = 0) => {
      for (let i = 0; i < n; i++) {
        const bm = cMats[(seed + i * 3) % cMats.length];
        const bk = new THREE.Mesh(new THREE.BoxGeometry(0.26 - i * 0.015, 0.045, 0.19), bm);
        bk.position.set(x + ((i % 2) ? 0.01 : -0.01), y + 0.024 + i * 0.046, z);
        bk.rotation.y = ((seed + i) % 5 - 2) * 0.12;
        bk.castShadow = true; bk.receiveShadow = true;
        scene.add(bk);
      }
    };
    const addMug = (x, y, z, seed = 0) => {
      const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 12), cMats[seed % cMats.length]);
      mug.position.set(x, y + 0.05, z); mug.castShadow = true; scene.add(mug);
      const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.012, 12), mPaper);
      saucer.position.set(x, y + 0.006, z); scene.add(saucer);
    };
    const addBottle = (x, y, z) => {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.19, 12), mWater);
      b.position.set(x, y + 0.095, z); b.castShadow = true; scene.add(b);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.025, 10), mWhite);
      cap.position.set(x, y + 0.2, z); scene.add(cap);
    };
    const addPenCup = (x, y, z, seed = 0) => {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.11, 12), mDark);
      cup.position.set(x, y + 0.055, z); cup.castShadow = true; scene.add(cup);
      for (let p = 0; p < 4; p++) {
        const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 6), cMats[(seed + p * 2) % cMats.length]);
        pen.position.set(x + (p - 1.5) * 0.012, y + 0.11, z + ((p % 2) - 0.5) * 0.015);
        pen.rotation.z = (p - 1.5) * 0.12;
        scene.add(pen);
      }
    };
    const addPaperStack = (x, y, z, rotY = 0) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.31), mPaper);
      p.position.set(x, y + 0.015, z); p.rotation.y = rotY; p.castShadow = true; scene.add(p);
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.012, 0.08), mSticky);
      st.position.set(x + 0.05, y + 0.036, z - 0.05); st.rotation.y = rotY + 0.2; scene.add(st);
    };
    const addFileTray = (x, y, z, seed = 0) => {
      box(0.28, 0.05, 0.34, mDark, x, y + 0.025, z);
      box(0.24, 0.03, 0.3, mPaper, x, y + 0.055, z);
      box(0.25, 0.025, 0.3, cMats[seed % cMats.length], x + 0.01, y + 0.08, z);
    };
    const addDeskLamp = (x, y, z) => {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.022, 14), mDark);
      base.position.set(x, y + 0.011, z); scene.add(base);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 8), mSilver);
      arm.position.set(x, y + 0.19, z); arm.rotation.z = -0.18; scene.add(arm);
      const head = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.12, 14), mDark);
      head.position.set(x + 0.06, y + 0.35, z); head.rotation.z = 0.45; head.castShadow = true; scene.add(head);
    };
    const addArchiveBox = (x, y, z, rotY = 0) => {
      const g = new THREE.Group();
      const bx = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.32), mCardboard);
      bx.castShadow = true; bx.receiveShadow = true;
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.05, 0.34), mCardboard);
      lid.position.y = 0.15;
      const lbl = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.01), mPaper);
      lbl.position.set(0, 0.02, 0.165);
      g.add(bx, lid, lbl); g.position.set(x, y + 0.14, z); g.rotation.y = rotY;
      scene.add(g);
    };
    const addSmallProp = (x, y, z, seed = 0) => {
      const kind = seed % 5;
      if (kind === 0) addBookStack(x, y, z, 2 + (seed % 3), seed);
      else if (kind === 1) addMug(x, y, z, seed);
      else if (kind === 2) addPenCup(x, y, z, seed);
      else if (kind === 3) addPaperStack(x, y, z, (seed % 4) * 0.2);
      else addBottle(x, y, z);
    };

    if (rm.week === 1) {
      // Pack Week 1 Oak Conference Table, Bookcase Cubbies, Benches & Floor Corners with realistic study/office clutter
      const tblSpots = [
        [-0.45, 0.82, 0.35], [0.22, 0.82, 0.15], [-0.12, 0.82, -0.75], [0.42, 0.82, -1.15],
        [-0.38, 0.82, 1.45], [0.18, 0.82, 1.12], [-0.52, 0.82, -0.18], [0.55, 0.82, -0.05],
        [0.05, 0.82, 0.65], [-0.25, 0.82, -1.55], [0.52, 0.82, 1.05], [-0.08, 0.82, 1.65]
      ];
      tblSpots.forEach((p, i) => addSmallProp(p[0], p[1], p[2], i + rm.id * 3));
      addDeskLamp(-0.55, 0.82, -1.55);
      addFileTray(0.42, 0.82, -1.52, 2);
      addFileTray(-0.42, 0.82, 0.72, 5);
      addBookStack(0.15, 0.18, 1.78, 4, 1); // Books tucked in table's front oak cubby
      addBookStack(-0.22, 0.18, 1.78, 3, 4);
      addBookStack(1.25, 0.51, -1.05, 2, 7); // Books on bench
      addPaperStack(1.22, 0.51, 1.25, 0.3);
      addArchiveBox(-2.35, 0.03, 2.35, 0.25);
      addArchiveBox(-2.25, 0.03, 1.85, -0.15);
      addArchiveBox(2.42, 0.03, -1.85, 0.4);
      addPlant(2.45, 0.03, 2.35, 0.72, false);
      // Extra vases, frames & book rows inside tall back bookcase cubbies
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 5; c++) {
          addBookStack(-0.62 + c * 0.66, 0.38 + r * 0.62, -2.68, 2 + ((r + c) % 2), r * 7 + c);
        }
      }
    } else if (rm.week === 2) {
      // Pack Week 2 Co-Working Tables, Pantry Counter, Coffee Table & Lounge with bustling office clutter
      const spots = [
        [-1.75, 0.81, 1.05], [-0.85, 0.81, 1.12], [-1.15, 0.81, 1.72], [-1.72, 0.81, 1.68],
        [-0.55, 0.81, 1.02], [-1.85, 0.81, -0.45], [-0.95, 0.81, -0.52], [-1.35, 0.81, -1.02],
        [-0.82, 0.81, -0.95], [2.15, 1.02, -0.05], [2.35, 1.02, 0.45], [2.05, 1.02, -1.25],
        [2.32, 1.02, -0.65], [1.15, 0.49, 1.15], [1.52, 0.49, 1.38], [2.25, 0.48, 1.35]
      ];
      spots.forEach((p, i) => addSmallProp(p[0], p[1], p[2], i + rm.id * 5));
      addFileTray(-1.55, 0.81, 1.25, 3);
      addFileTray(-1.12, 0.81, -0.62, 6);
      addDeskLamp(-1.92, 0.81, 0.92);
      addArchiveBox(-2.52, 0.03, 2.25, 0.15);
      addArchiveBox(-2.45, 0.31, 2.22, -0.2);
      addArchiveBox(0.35, 0.03, -2.25, 0.35);
      addPlant(2.55, 0.03, 0.85, 0.65, true);
      addPlant(-2.55, 0.03, 0.55, 0.7, false);
    } else if (rm.week === 3) {
      // Pack all 6 Modular Cubicles + Left/Right Oak Credenzas + Back Cabinets with realistic office clutter
      let ci = 0;
      for (const rowX of [-1.45, 1.45]) {
        for (const cz of [-1.55, 0.15, 1.75]) {
          addSmallProp(rowX - 0.52, 0.81, cz - 0.18, ci++);
          addSmallProp(rowX + 0.52, 0.81, cz - 0.22, ci++);
          addSmallProp(rowX - 0.45, 0.81, cz + 0.24, ci++);
          addFileTray(rowX + 0.48, 0.81, cz + 0.18, ci++);
          if (ci % 2 === 0) addDeskLamp(rowX - 0.62, 0.81, cz - 0.32);
        }
      }
      // Credenza tops packed with binders, boxes & trays
      for (const lz of [-1.8, -0.7, 0.4, 1.5, 2.2]) {
        addBookStack(-2.62, 1.18, lz, 3, ci++);
        addSmallProp(2.65, 1.18, lz, ci++);
      }
      addArchiveBox(-2.15, 0.03, -2.15, 0.1);
      addArchiveBox(1.85, 0.5, -2.68, -0.12);
      addBookStack(-1.55, 1.28, -2.68, 4, 2);
      addFileTray(-0.45, 1.28, -2.68, 8);
    } else {
      // Pack all 4 Executive Corner L-Cubicles with binders, paper stacks, mugs, lamps, pen cups & floor boxes
      let ei = 0;
      for (const [cx, cz] of [[-1.15, 1.15], [1.25, 1.15], [-1.15, -1.25], [1.25, -1.25]]) {
        addSmallProp(cx - 0.72, 0.81, cz - 0.45, ei++);
        addSmallProp(cx + 0.72, 0.81, cz - 0.12, ei++);
        addSmallProp(cx - 0.68, 0.81, cz + 0.02, ei++);
        addFileTray(cx + 0.45, 0.81, cz - 0.68, ei++);
        addBookStack(cx - 0.78, 0.81, cz + 0.72, 3, ei++);
        addDeskLamp(cx + 0.82, 0.81, cz - 0.68);
        addPaperStack(cx - 0.32, 0.81, cz + 0.18, 0.25);
      }
      addArchiveBox(-2.45, 0.03, 2.45, 0.2);
      addArchiveBox(2.45, 0.03, 2.35, -0.18);
      addArchiveBox(2.42, 0.03, -2.42, 0.3);
      addPlant(-2.45, 0.03, -2.45, 0.95, true);
      addPlant(2.48, 0.03, 0.05, 0.72, false);
    }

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

  askHintConfirm() {
    if (!this._targets.length) return;
    if (document.getElementById('o3dHintModal')) return;
    const vp = document.getElementById('o3dViewport');
    if (!vp) return;
    vp.insertAdjacentHTML('beforeend', `<div class="o3d-done-overlay" id="o3dHintModal" role="dialog" aria-modal="true" aria-label="Hint Warning">
      <div class="o3d-done-card">
        <div style="font-size:2.2rem">⚠️</div>
        <h3>Use Hint? (−5 Points)</h3>
        <p>${this._isReplay
          ? 'Highlight one remaining item in the 3D office? (Replay mode: 0 points deducted.)'
          : 'Warning: Using a hint will deduct <b>−5 points</b> from your score for each hint used. Are you sure you want to continue?'}</p>
        <div class="o3d-brief-acts">
          <button type="button" class="btn alt" data-o3d="hint_cancel">Cancel</button>
          <button type="button" class="btn" data-o3d="hint_confirm">${this._isReplay ? 'Show Hint' : 'Use Hint (−5 pts)'}</button>
        </div>
      </div>
    </div>`);
  },

  async triggerHint() {
    if (!this._targets.length) return;
    const pick = this._targets[0];
    this._hintMesh = pick.mesh;
    this._hintTimer = 2.8;
    if (SPES.Sound && SPES.Sound.on) SPES.Sound.play('bad');
    this._showToast(
      this._isReplay
        ? `💡 Hint: Look for "${pick.item.name}" pulsing in the 3D room!`
        : `💡 Hint used (−5 pts): Look for "${pick.item.name}" pulsing in the 3D room!`,
      'info'
    );
    if (!this._isReplay) {
      const r = await SPES.API.post('/api/office3d/action', { room: this._roomIdx, kind: 'hint' });
      if (r && r.ok && r.data) this._syncUserPointsAndProgress(r.data);
    }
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
    if (mesh) this._animating.push({ mesh, t: 0 });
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
    this._showToast(this._isReplay ? 'Not a target item! (Replay mode)' : '✕ Wrong item! (−5 points)', 'bad');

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
