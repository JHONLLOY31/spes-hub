// Automatic Supabase database + organized Batch/User folders + photos backup script for SPES Hub.
// Folder layout inside backups/:
//   - spes-hub-backup-YYYY-MM-DD.json
//   - Batches/<Batch Code - Name>/<Beneficiary Name (SPES-ID)>/
//       personal-information.txt, personal-information.json, history.txt, history.json, photos/
//   - Staff/<Staff Name (role)>/
const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');
const { buildOrganizedBackup } = require('../server/backupBuilder');

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://ljilybiftodjlicnrxta.supabase.co';
const SUPABASE_SECRET_KEY = process.env.SUPABASE_SECRET_KEY || '';

if (!SUPABASE_SECRET_KEY) {
  console.error('Missing SUPABASE_SECRET_KEY environment variable.');
  process.exit(1);
}

const sb = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
  auth: { autoRefreshToken: false, persistSession: false }
});

const TABLES = [
  'batches', 'profiles', 'attendance', 'attendance_manual', 'attendance_excuses',
  'journals', 'events', 'announcements', 'notifications', 'activity',
  'feedback', 'bug_reports', 'game_progress', 'points', 'presence', 'messages'
];

async function run() {
  const out = {
    project: 'SPES Hub',
    exportedAt: new Date().toISOString(),
    counts: {},
    tables: {}
  };

  for (const t of TABLES) {
    const { data, error } = await sb.from(t).select('*');
    if (error) {
      console.warn(`Warning exporting ${t}:`, error.message);
      out.tables[t] = [];
      out.counts[t] = 0;
    } else {
      out.tables[t] = data || [];
      out.counts[t] = (data || []).length;
    }
  }

  const dir = path.join(__dirname, '..', 'backups');
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });

  // Build organized Batch -> User Name -> PIS + History + Photos folders
  const { textEntries, photoJobs } = buildOrganizedBackup(out);
  for (const e of textEntries) {
    const dest = path.join(dir, e.name);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, e.data, 'utf8');
  }

  let savedPhotos = 0;
  const photoCache = new Map();
  for (const job of photoJobs) {
    try {
      let buf = photoCache.get(job.storagePath);
      if (!buf) {
        const { data, error } = await sb.storage.from('photos').download(job.storagePath);
        if (error || !data) continue;
        buf = Buffer.from(await data.arrayBuffer());
        photoCache.set(job.storagePath, buf);
      }
      const dest = path.join(dir, job.destPath);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, buf);
      savedPhotos++;
    } catch (e) {
      console.warn(`Skipped photo ${job.storagePath}:`, e.message);
    }
  }
  out.counts.photos = savedPhotos;

  const dateTag = new Date().toISOString().slice(0, 10);
  const file = path.join(dir, `spes-hub-backup-${dateTag}.json`);
  fs.writeFileSync(file, JSON.stringify(out, null, 2), 'utf8');
  console.log('Organized backup saved to:', dir);
  console.log(`Files created: ${textEntries.length} text/json + ${savedPhotos} photos`);
  console.log('Counts:', JSON.stringify(out.counts));
}

run().catch(err => {
  console.error('Backup failed:', err);
  process.exit(1);
});
