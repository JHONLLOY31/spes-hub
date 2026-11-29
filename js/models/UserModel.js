// User model — reads from the API-synced in-memory cache.
SPES.UserModel = {
  all() { return SPES.DB.get('users', []); },
  byId(id) {
    const me = this.session();
    if (me && me.id === id) return me;
    return this.all().find(u => u.id === id) || null;
  },
  seed() {},
  startDate(u) { return u.startDate || SPES.BatchModel.start(u.batch); },
  workDates(u) {
    const extra = SPES.AttendanceModel && SPES.AttendanceModel.makeupCount ? SPES.AttendanceModel.makeupCount(u.id) : 0;
    const targetWorkingDays = SPES.BatchModel.DAYS + extra;
    const out = [], d = new Date(this.startDate(u) + 'T00:00:00');
    let counted = 0, guard = 0;
    while (counted < targetWorkingDays && guard < 120) {
      guard++;
      const w = d.getDay();
      if (!(SPES.BatchModel.SKIP_WEEKENDS && (w === 0 || w === 6))) {
        const ds = d.toLocaleDateString('en-CA');
        out.push(ds);
        if (!(SPES.EventModel && SPES.EventModel.isHoliday(ds))) counted++;
      }
      d.setDate(d.getDate() + 1);
    }
    return out;
  },
  session() { return SPES.DB.get('me', null); },
  setSession(u) { SPES.DB.set('me', u || null); },
  updateLocal(id, patch) {
    const me = this.session();
    if (me && me.id === id) SPES.DB.set('me', { ...me, ...patch });
    SPES.DB.set('users', this.all().map(u => u.id === id ? { ...u, ...patch } : u));
  }
};
