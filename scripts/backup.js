// Automatic Supabase database + private Storage photos backup script for SPES Hub.
// Exports all 16 data tables to backups/spes-hub-backup-YYYY-MM-DD.json
// AND downloads all files from the private `photos` bucket into backups/photos/.
const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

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

async function listPhotos(prefix = '') {
  const files = [];
  const { data, error } = await sb.storage.from('photos').list(prefix, { limit: 1000 });
  if (error || !data) return files;
  for (const item of data) {
    if (!item || !item.name) continue;
    const full = prefix ? `${prefix}/${item.name}` : item.name;
    // Supabase Storage folders have id === null (or metadata === null)
    if (!item.id && !item.metadata) {
      const nested = await listPhotos(full);
      files.push(...nested);
    } else {
      files.push(full);
    }
  }
  return files;
}

async function run() {
  const out = {
    project: 'SPES Hub',
    exportedAt: new Date().toISOString(),
    counts: {},
    tables: {},
    photos: []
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
  const photosDir = path.join(dir, 'photos');
  fs.mkdirSync(photosDir, { recursive: true });

  // Download all photos from the private `photos` bucket
  const photoPaths = await listPhotos('');
  let savedPhotos = 0;
  for (const p of photoPaths) {
    try {
      const { data, error } = await sb.storage.from('photos').download(p);
      if (error || !data) {
        console.warn(`Skipped photo ${p}:`, error && error.message);
        continue;
      }
      const dest = path.join(photosDir, p);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, Buffer.from(await data.arrayBuffer()));
      out.photos.push(p);
      savedPhotos++;
    } catch (e) {
      console.warn(`Error downloading photo ${p}:`, e.message);
    }
  }
  out.counts.photos = savedPhotos;

  const dateTag = new Date().toISOString().slice(0, 10);
  const file = path.join(dir, `spes-hub-backup-${dateTag}.json`);
  fs.writeFileSync(file, JSON.stringify(out, null, 2), 'utf8');
  console.log('Database backup saved:', file);
  console.log(`Photos backed up: ${savedPhotos} / ${photoPaths.length}`);
  console.log('Counts:', JSON.stringify(out.counts));
}

run().catch(err => {
  console.error('Backup failed:', err);
  process.exit(1);
});
