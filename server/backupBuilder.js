// Shared systematic folder organizer for SPES Hub backups (used by GitHub Actions & Office Head ZIP download).
// Produces clean folders:
//   Batches/<BatchCode - BatchName>/<Full Name (SPES-ID)>/
//     - personal-information.txt  (human-readable PIS & account details)
//     - personal-information.json (structured profile & PIS)
//     - history.txt               (human-readable attendance, excuses, journals, games & activity history)
//     - history.json              (structured history)
//     - photos/<photo-files>      (all avatar, ID, attendance, journal, excuse & bug photos of that user)

function safeName(s, fallback = 'Unknown') {
  const clean = String(s || '')
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 70);
  return clean || fallback;
}

function fmtPisText(u) {
  const pis = (u && u.pis) || {};
  const lines = [
    '============================================================',
    'SPES HUB — PERSONAL INFORMATION SHEET & ACCOUNT RECORD',
    '============================================================',
    `Full Name      : ${u.name || ''}`,
    `SPES ID        : ${u.spes_id || 'Not assigned'}`,
    `Batch Code     : ${u.batch_code || 'Unassigned'}`,
    `Username       : @${u.username || ''}`,
    `Email          : ${u.email || pis.email || ''}`,
    `Gender         : ${u.gender || pis.sex || ''}`,
    `Role / Status  : ${u.role || ''} / ${u.status || ''}`,
    `Start Date     : ${u.start_date || ''}`,
    `Registered At  : ${u.created_at || ''}`,
    ''
  ];
  if (Object.keys(pis).length) {
    lines.push('--- PERSONAL INFORMATION SHEET (PIS) ---');
    for (const [k, v] of Object.entries(pis)) {
      if (v === null || v === undefined || v === '' || k === 'photo') continue;
      const val = Array.isArray(v)
        ? v.map(item => typeof item === 'object' ? JSON.stringify(item) : String(item)).join(', ')
        : (typeof v === 'object' ? JSON.stringify(v) : String(v));
      lines.push(`${k}: ${val}`);
    }
  } else {
    lines.push('(Personal Information Sheet not submitted yet)');
  }
  return lines.join('\n') + '\n';
}

function fmtHistoryText(u, h) {
  const lines = [
    '============================================================',
    `SPES HUB — ACTIVITY & PROGRAM HISTORY: ${u.name || ''}`,
    `SPES ID: ${u.spes_id || '—'} | Batch: ${u.batch_code || '—'}`,
    '============================================================',
    '',
    `[SUMMARY]`,
    `Game Points        : ${h.points}`,
    `Journal Points     : ${h.journalPoints}`,
    `Attendance Records : ${h.attendance.length} (Manual marks: ${h.attendanceManual.length})`,
    `Excuses Filed      : ${h.excuses.length}`,
    `Journals Written   : ${h.journals.length}`,
    `Activity Entries   : ${h.activity.length}`,
    `Messages Sent/Recd : ${h.messages.length}`,
    '',
    '--- ATTENDANCE RECORDS ---'
  ];
  if (h.attendance.length) {
    for (const a of h.attendance) {
      lines.push(`${a.date} | ${a.slot} | ${a.status} | ${a.late_minutes ? `Late ${a.late_minutes}m (-${a.points_deducted || 0} pts)` : 'On time'} | Submitted: ${a.submitted_at} | By: ${a.reviewed_by || '—'}`);
    }
  } else lines.push('(No attendance records)');

  if (h.attendanceManual.length) {
    lines.push('', '--- MANUAL ATTENDANCE MARKS ---');
    for (const m of h.attendanceManual) {
      lines.push(`${m.date} | Period: ${m.period || 'FULL'} | Marked by: ${m.marked_by || 'Admin'} at ${m.marked_at || ''}`);
    }
  }

  lines.push('', '--- EXCUSES ---');
  if (h.excuses.length) {
    for (const ex of h.excuses) {
      lines.push(`${ex.date} | ${ex.category} | ${ex.status}${ex.makeup_granted ? ' (+1 Make-up Day)' : ''} | ${ex.reason}`);
    }
  } else lines.push('(No excuses filed)');

  lines.push('', '--- DAILY JOURNALS ---');
  if (h.journals.length) {
    for (const j of h.journals) {
      lines.push(`Day ${j.day} (${j.date || ''}) [${j.status}]${j.points_awarded ? ` ★ +${j.points_awarded} pts` : ''}${j.event ? ` · Event: ${j.event}` : ''}`);
      lines.push(`  ${String(j.text || '').replace(/\n/g, '\n  ')}`);
    }
  } else lines.push('(No journal entries)');

  lines.push('', '--- WEB APP ACTIVITY LOG ---');
  if (h.activity.length) {
    for (const act of h.activity) {
      lines.push(`${act.created_at || ''} | ${act.text || ''}`);
    }
  } else lines.push('(No activity logged)');

  return lines.join('\n') + '\n';
}

function collectUserPhotoPaths(u, h) {
  const paths = new Set();
  const addPath = p => {
    if (!p || typeof p !== 'string') return;
    // Handle raw storage path or /api/photos?p=...
    const m = /[?&]p=([^&]+)/.exec(p);
    const clean = m ? decodeURIComponent(m[1]) : p;
    if (/^(avatars|attendance|journals|excuses|messages|bugs)\//.test(clean)) paths.add(clean);
  };
  addPath(u.avatar_path);
  if (u.pis && u.pis.photo) addPath(u.pis.photo);
  if (u.settings && u.settings.idCard && u.settings.idCard.photo) addPath(u.settings.idCard.photo);
  for (const a of h.attendance) addPath(a.photo_path);
  for (const ex of h.excuses) addPath(ex.photo_path);
  for (const j of h.journals) {
    for (const ph of (j.photos || [])) addPath(ph);
  }
  for (const b of h.bugs) addPath(b.screenshot_path);
  for (const m of h.messages) {
    if (m.sender_id === u.id) addPath(m.image_path);
  }
  return [...paths];
}

// Returns { textEntries: [{ name, data }], photoJobs: [{ storagePath, destPath }] }
function buildOrganizedBackup(payload) {
  const T = payload.tables || {};
  const batches = T.batches || [];
  const profiles = T.profiles || [];
  const attendance = T.attendance || [];
  const attManual = T.attendance_manual || [];
  const excuses = T.attendance_excuses || [];
  const journals = T.journals || [];
  const activity = T.activity || [];
  const feedback = T.feedback || [];
  const bugs = T.bug_reports || [];
  const gameProgress = T.game_progress || [];
  const points = T.points || [];
  const messages = T.messages || [];

  const batchMap = new Map(batches.map(b => [b.code, b]));
  const pointsMap = new Map(points.map(p => [p.user_id, p.total || 0]));

  const textEntries = [];
  const photoJobs = [];

  // Batch summary files
  for (const b of batches) {
    const bFolder = `Batches/${safeName(`${b.code} - ${b.name}`)}`;
    const mem = profiles.filter(u => u.role === 'beneficiary' && u.batch_code === b.code);
    textEntries.push({
      name: `${bFolder}/batch-info.json`,
      data: JSON.stringify({ batch: b, totalMembers: mem.length, members: mem.map(m => ({ name: m.name, spesId: m.spes_id, status: m.status, email: m.email })) }, null, 2)
    });
  }

  // Per-user folders inside their Batch (or Staff/)
  for (const u of profiles) {
    const isStaff = u.role !== 'beneficiary';
    let folderBase;
    if (isStaff) {
      folderBase = `Staff/${safeName(`${u.name} (${u.role})`)}`;
    } else {
      const b = batchMap.get(u.batch_code);
      const bFolder = b ? safeName(`${b.code} - ${b.name}`) : safeName(u.batch_code || 'Unassigned');
      const uFolder = safeName(u.spes_id ? `${u.name} (${u.spes_id})` : u.name);
      folderBase = `Batches/${bFolder}/${uFolder}`;
    }

    const uAtt = attendance.filter(x => x.user_id === u.id).sort((a, b) => String(a.date).localeCompare(String(b.date)));
    const uMan = attManual.filter(x => x.user_id === u.id);
    const uExc = excuses.filter(x => x.user_id === u.id);
    const uJrn = journals.filter(x => x.user_id === u.id).sort((a, b) => (a.day || 0) - (b.day || 0));
    const uAct = activity.filter(x => x.user_id === u.id);
    const uFb = feedback.filter(x => x.user_id === u.id);
    const uBugs = bugs.filter(x => x.user_id === u.id);
    const uGp = gameProgress.filter(x => x.user_id === u.id);
    const uMsgs = messages.filter(x => x.sender_id === u.id || x.receiver_id === u.id);
    const uPts = pointsMap.get(u.id) || 0;
    const uJrnPts = uJrn.reduce((s, j) => s + (Number(j.points_awarded) || 0), 0);

    const historyObj = {
      userId: u.id,
      name: u.name,
      spesId: u.spes_id || null,
      batch: u.batch_code || null,
      points: uPts,
      journalPoints: uJrnPts,
      attendance: uAtt,
      attendanceManual: uMan,
      excuses: uExc,
      journals: uJrn,
      gameProgress: uGp,
      activity: uAct,
      feedback: uFb,
      bugs: uBugs,
      messages: uMsgs
    };

    textEntries.push(
      { name: `${folderBase}/personal-information.txt`, data: fmtPisText(u) },
      { name: `${folderBase}/personal-information.json`, data: JSON.stringify({ profile: u, pis: u.pis || null }, null, 2) },
      { name: `${folderBase}/history.txt`, data: fmtHistoryText(u, historyObj) },
      { name: `${folderBase}/history.json`, data: JSON.stringify(historyObj, null, 2) }
    );

    const userPhotos = collectUserPhotoPaths(u, historyObj);
    for (const sp of userPhotos) {
      const cat = sp.split('/')[0] || 'photo';
      const baseFile = safeName(sp.split('/').pop(), 'photo.jpg');
      photoJobs.push({
        storagePath: sp,
        destPath: `${folderBase}/photos/${cat}_${baseFile}`
      });
    }
  }

  return { textEntries, photoJobs };
}

module.exports = { buildOrganizedBackup, safeName };
