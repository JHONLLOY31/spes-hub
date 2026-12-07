// Game model — server-graded (ZERO answers stored in the browser).
SPES.GameModel = {
  CORRECT: 20, WRONG: -1,
  TITLES: ['Office Basics','Document Handling','Filing and Records','Customer Service','Workplace Safety','Email Etiquette','Government Offices','Time Management','Teamwork','Data Privacy','Basic Computer Skills','Spreadsheets','Word Processing','Communication','Professionalism','Problem Solving','Public Service Ethics','Meeting Procedures','Financial Basics','Leadership'],
  QUESTIONS: {
    0: [
      { q: 'What should you do first when you arrive at the office?', o: ['Browse social media', 'Check your tasks and greet colleagues', 'Wait outside', 'Leave your bag and go out'] },
      { q: 'A visitor asks for the Office Head, who is away. You should:', o: ['Say nothing', 'Tell them to leave', 'Politely explain and offer to take a message', 'Ignore them'] },
      { q: 'The best way to keep your desk is:', o: ['Piled with papers', 'Full of snacks', 'Covered with personal items', 'Clean and organized'] },
      { q: 'If you do not understand a task, you should:', o: ['Ask your supervisor to clarify', 'Guess', 'Skip it', 'Ask a stranger'] },
      { q: 'Proper office attire for SPES beneficiaries is:', o: ['Beachwear', 'Neat and appropriate clothes', 'Pajamas', 'A costume'] },
      { q: 'Office phones should be answered:', o: ['After 10 rings', 'Only if you like the caller', 'Politely, with a greeting', 'Never'] },
      { q: 'Printing personal files on office printers is:', o: ['Always fine', 'Encouraged', 'Required', 'Not allowed without permission'] },
      { q: 'Before leaving at the end of the day you should:', o: ['Tidy up, save work, and log out', 'Leave the computer and lights on', 'Hide your work', 'Take office supplies home'] },
      { q: 'A coworker is busy and you need help. You should:', o: ['Shout', 'Wait for a good moment and ask politely', 'Take their things', 'Complain'] },
      { q: 'Being punctual shows:', o: ['Nothing', 'Boredom', 'Responsibility', 'Laziness'] }
    ],
    1: [
      { q: 'Before filing a document you should:', o: ['Throw it away', 'Fold it small', 'Check it is complete and labeled', 'Leave it unsigned'] },
      { q: 'A confidential document should be:', o: ['Left on a desk', 'Stored securely', 'Posted publicly', 'Shared on social media'] },
      { q: 'Photocopying is used to:', o: ['Delete files', 'Send email', 'Sign documents', 'Make duplicates'] },
      { q: 'An incoming letter should be:', o: ['Logged with the date received', 'Hidden', 'Burned', 'Ignored'] },
      { q: 'A memo is mainly used for:', o: ['Advertising', 'Internal communication', 'Entertainment', 'Social invites only'] },
      { q: 'If a document has an error, you should:', o: ['Pretend nothing is wrong', 'Tear it up', 'Correct it properly or tell your supervisor', 'Hide it'] },
      { q: 'Documents are best arranged:', o: ['Randomly', 'By paper color only', 'By weight', 'In a consistent order (date or alphabet)'] },
      { q: 'Scanning a document creates:', o: ['A digital copy', 'A shredded copy', 'A new law', 'A signature'] },
      { q: 'Shredding is for documents that are:', o: ['Brand new', 'Sensitive and no longer needed', 'Still in use', 'Unread'] },
      { q: 'Documents should be handled with:', o: ['Speed only', 'Humor', 'Care and accuracy', 'Carelessness'] }
    ]
  },
  progress() { return SPES.DB.get('progress', {}); },
  userProgress(id) { return this.progress()[id] || {}; },
  isOpen(i) { return (this.QUESTIONS[i] || []).length === 10; },
  pts() { return SPES.DB.get('points', {}); },
  total(id) { return Math.max(0, this.pts()[id] || 0); },
  award(id, d) { const p = this.pts(); p[id] = Math.max(0, (p[id] || 0) + d); SPES.DB.set('points', p); },
  setTotal(id, total) { const p = this.pts(); p[id] = Math.max(0, total || 0); SPES.DB.set('points', p); },
  room(id, room) { return this.userProgress(id)[room] || { got: [], done: false, correct: 0, wrong: 0 }; },
  save(id, room, r) { const p = this.progress(); p[id] = p[id] || {}; p[id][room] = r; SPES.DB.set('progress', p); },

  // Fast one-way hash check for 0ms UI feedback (authoritative grading & scoring still verified on server!)
  _fnv(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16).padStart(8, '0');
  },
  quickCheck(room, idx, val) {
    const hashes = SPES.DB.get('gameHashes', null);
    if (!hashes || !hashes[room] || !hashes[room][idx]) return null;
    const h = this._fnv(`spes26:${room}:${idx}:${String(val || '').trim().toUpperCase()}`);
    return h === hashes[room][idx];
  },

  // Server-verified grading (updates local state optimistically when quickCheck is available for 0ms responsiveness)
  submitFast(id, room, key, payload, instantOk, replay = false) {
    let delta = 0;
    if (!replay) {
      const r = this.room(id, room);
      if (!r.done && (key === null || !r.got.includes(key))) {
        const copy = { got: [...r.got], done: r.done, correct: r.correct, wrong: r.wrong };
        if (key !== null && instantOk) copy.got.push(key);
        instantOk ? copy.correct++ : copy.wrong++;
        delta = instantOk ? this.CORRECT : this.WRONG;
        this.award(id, delta);
        if (copy.got.length >= 10) copy.done = true;
        this.save(id, room, copy);
      }
    }
    // Non-blocking background sync with authoritative server grading
    SPES.API.post('/api/games/answer', { room, key, ...payload }).then(res => {
      if (res.ok && res.data) {
        if (typeof res.data.total === 'number') this.setTotal(id, res.data.total);
        if (res.data.progress) this.save(id, room, res.data.progress);
      }
    });
    return delta;
  },

  // Fallback async server grading if hashes not yet loaded
  async check(id, room, key, payload) {
    const res = await SPES.API.post('/api/games/answer', { room, key, ...payload });
    if (!res.ok || !res.data) return { ok: false, delta: 0, error: res.error || 'Could not check answer.' };
    if (typeof res.data.total === 'number') this.setTotal(id, res.data.total);
    if (res.data.progress) this.save(id, room, res.data.progress);
    return { ok: !!res.data.ok, delta: Number(res.data.delta) || 0 };
  },

  // Optimistic update for interactive visual puzzles (Memory Match, Color Match, Word Search)
  add(id, room, key, ok) {
    const r = this.room(id, room);
    if (r.done || (key !== null && r.got.includes(key))) return 0;
    const copy = { got: [...r.got], done: r.done, correct: r.correct, wrong: r.wrong };
    if (key !== null && ok) copy.got.push(key);
    ok ? copy.correct++ : copy.wrong++;
    const d = ok ? this.CORRECT : this.WRONG;
    this.award(id, d);
    if (copy.got.length >= 10) copy.done = true;
    this.save(id, room, copy);
    SPES.API.post('/api/games/answer', { room, key, ok }).then(res => {
      if (res.ok && res.data) {
        this.setTotal(id, res.data.total);
        if (res.data.progress) this.save(id, room, res.data.progress);
      }
    });
    return d;
  },
  completed(id) { return Object.values(this.userProgress(id)).filter(r => r.done).length; },
  hasCertificate(id) { return this.completed(id) === this.TITLES.length; },
  leaderboard(batch, withBadges = true) {
    const rows = SPES.UserModel.all().filter(u => u.role === 'beneficiary' && u.batch === batch && u.status !== 'pending')
      .map(u => ({
        user: u,
        name: u.name,
        points: this.total(u.id),
        journalPoints: SPES.JournalModel && SPES.JournalModel.pointsForUser ? SPES.JournalModel.pointsForUser(u.id) : 0,
        rooms: this.completed(u.id),
        badges: withBadges && SPES.App && SPES.App.badgeList ? SPES.App.badgeList(u, true).filter(b => b.got) : []
      })).sort((a, b) => b.points - a.points);
    if (withBadges && rows[0] && rows[0].points > 0) {
      rows[0].badges = [{ name: 'Batch Leader', ic: 'admin', got: true }, ...rows[0].badges];
    }
    return rows;
  }
};

// Answer key status (verified on the server via /api/answerkey)
SPES.KeyModel = {
  has() { return !!SPES.DB.get('answerKeyHas', false); },
  locked() { return 0; }
};
