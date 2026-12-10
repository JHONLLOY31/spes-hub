// Zero-dependency 20-Day SPES Accomplishment Journal .docx builder with embedded photos.
const zlib = require('zlib');

// ---- CRC32 + ZIP Builder (supports deflated XML + stored binary images) ----
const CRC = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[i] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function buildZip(entries) {
  const locals = [], centrals = [];
  let offset = 0;
  for (const e of entries) {
    const nb = Buffer.from(e.name, 'utf8');
    const raw = Buffer.isBuffer(e.data) ? e.data : Buffer.from(e.data, 'utf8');
    const isBin = /\.(png|jpe?g|webp)$/i.test(e.name);
    const db = isBin ? raw : zlib.deflateRawSync(raw);
    const method = isBin ? 0 : 8;
    const crc = crc32(raw);

    const loc = Buffer.alloc(30 + nb.length);
    loc.writeUInt32LE(0x04034b50, 0); loc.writeUInt16LE(20, 4); loc.writeUInt16LE(method, 8);
    loc.writeUInt32LE(crc, 14); loc.writeUInt32LE(db.length, 18); loc.writeUInt32LE(raw.length, 22);
    loc.writeUInt16LE(nb.length, 26);
    nb.copy(loc, 30); locals.push(loc, db);

    const cen = Buffer.alloc(46 + nb.length);
    cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(20, 4); cen.writeUInt16LE(20, 6);
    cen.writeUInt16LE(method, 10); cen.writeUInt32LE(crc, 16);
    cen.writeUInt32LE(db.length, 20); cen.writeUInt32LE(raw.length, 24);
    cen.writeUInt16LE(nb.length, 28); cen.writeUInt32LE(offset, 42);
    nb.copy(cen, 46); centrals.push(cen);
    offset += loc.length + db.length;
  }
  const cenSize = centrals.reduce((s, b) => s + b.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0); eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10); eocd.writeUInt32LE(cenSize, 12); eocd.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, ...centrals, eocd]);
}

// Detect image format & pixel dimensions from raw PNG/JPEG header for accurate Word aspect ratio
function imageMeta(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 24) return null;
  // PNG: 89 50 4E 47
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { ext: 'png', mime: 'image/png', w: buf.readUInt32BE(16) || 800, h: buf.readUInt32BE(20) || 600 };
  }
  // JPEG: FF D8
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) { i++; continue; }
      const marker = buf[i + 1];
      if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
        const h = buf.readUInt16BE(i + 5) || 600;
        const w = buf.readUInt16BE(i + 7) || 800;
        return { ext: 'jpg', mime: 'image/jpeg', w, h };
      }
      const len = buf.readUInt16BE(i + 2);
      if (!len || len < 2) break;
      i += 2 + len;
    }
    return { ext: 'jpg', mime: 'image/jpeg', w: 800, h: 600 };
  }
  return null;
}

const esc = s => String(s || '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const run = (text, { bold = false, italic = false, size = 21, color = '111111' } = {}) =>
  `<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>${bold ? '<w:b/>' : ''}${italic ? '<w:i/>' : ''}<w:color w:val="${color}"/><w:sz w:val="${size}"/><w:szCs w:val="${size}"/></w:rPr><w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;

const para = (inner, { align = 'left', before = 0, after = 100, line = 276, shading = '', borderBottom = false } = {}) => {
  const content = (typeof inner === 'string' && inner.startsWith('<w:r')) ? inner : run(inner);
  const shd = shading ? `<w:shd w:val="clear" w:color="auto" w:fill="${shading}"/>` : '';
  const bdr = borderBottom ? '<w:pBdr><w:bottom w:val="single" w:sz="8" w:space="4" w:color="D97706"/></w:pBdr>' : '';
  return `<w:p><w:pPr><w:jc w:val="${align}"/>${shd}${bdr}<w:spacing w:before="${before}" w:after="${after}" w:line="${line}" w:lineRule="auto"/></w:pPr>${content}</w:p>`;
};

function drawingRun(rId, docPrId, cx, cy, name) {
  return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${docPrId}" name="${esc(name)}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${docPrId}" name="${esc(name)}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rId}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
}

function infoTable(rows) {
  const trs = rows.map(([k, v]) =>
    `<w:tr>` +
    `<w:tc><w:tcPr><w:tcW w:w="2700" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="F1F5F9"/><w:tcMar><w:top w:w="75" w:type="dxa"/><w:bottom w:w="75" w:type="dxa"/><w:left w:w="120" w:type="dxa"/><w:right w:w="120" w:type="dxa"/></w:tcMar></w:tcPr>${para(run(k, { bold: true, size: 20, color: '0F172A' }), { after: 0 })}</w:tc>` +
    `<w:tc><w:tcPr><w:tcW w:w="6300" w:type="dxa"/><w:tcMar><w:top w:w="75" w:type="dxa"/><w:bottom w:w="75" w:type="dxa"/><w:left w:w="120" w:type="dxa"/><w:right w:w="120" w:type="dxa"/></w:tcMar></w:tcPr>${para(run(v, { size: 20, color: '111111' }), { after: 0 })}</w:tc>` +
    `</w:tr>`
  ).join('');
  return `<w:tbl><w:tblPr><w:tblW w:w="9000" w:type="dxa"/><w:tblBorders><w:top w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/><w:left w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/><w:bottom w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/><w:right w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/><w:insideH w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/><w:insideV w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/></w:tblBorders></w:tblPr><w:tblGrid><w:gridCol w:w="2700"/><w:gridCol w:w="6300"/></w:tblGrid>${trs}</w:tbl>`;
}

function formatLongDate(iso) {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Manila', month: 'long', day: 'numeric', year: 'numeric'
    }).format(new Date(String(iso).length === 10 ? iso + 'T00:00:00+08:00' : iso));
  } catch { return String(iso); }
}

/**
 * Builds a complete, formatted .docx buffer for a beneficiary's 20-Day Accomplishment Journal.
 * @param {object} opts { profile, batch, journals, fetchPhotoBuffer }
 */
async function buildJournalDocx({ profile, batch, journals, fetchPhotoBuffer }) {
  const byDay = new Map();
  for (const j of (journals || [])) byDay.set(Number(j.day), j);

  const submitted = (journals || []).filter(j => j.status === 'submitted');
  const day20 = byDay.get(20);
  const latestUpdate = submitted.reduce((max, j) => {
    const t = new Date(j.updated_at || j.date || 0).getTime();
    return t > max ? t : max;
  }, 0);
  const completedDate = submitted.length >= 20
    ? formatLongDate((day20 && (day20.updated_at || day20.date)) || (latestUpdate ? new Date(latestUpdate).toISOString() : null))
    : `In Progress (${submitted.length} / 20 days submitted)`;

  const totalJournalPts = (journals || []).reduce((s, j) => s + (Number(j.points_awarded) || 0), 0);
  const batchLabel = batch
    ? `${batch.code} — ${batch.name} (${batch.year})`
    : (profile.batch_code || '—');

  const mediaFiles = []; // { name, rId, data, ext }
  let imgCounter = 0;

  const bodyParts = [
    para(run('REPUBLIC OF THE PHILIPPINES', { bold: true, size: 20, color: '475569' }), { align: 'center', after: 20 }),
    para(run('PROVINCE OF DAVAO ORIENTAL • PUBLIC EMPLOYMENT SERVICE OFFICE (PESO)', { bold: true, size: 20, color: '475569' }), { align: 'center', after: 80 }),
    para(run('SPES 20-DAY ACCOMPLISHMENT JOURNAL', { bold: true, size: 32, color: '0F172A' }), { align: 'center', after: 140, borderBottom: true }),

    infoTable([
      ['Complete Name', profile.name || '—'],
      ['SPES ID Number', profile.spes_id || 'Pending Assignment'],
      ['SPES Batch', batchLabel],
      ['Duty Start Date (Day 1)', formatLongDate(profile.start_date || (batch && batch.start_date))],
      ['20-Day Completion Date', completedDate],
      ['Days Completed', `${submitted.length} / 20 Days`],
      ['Admin Journal Points', `${totalJournalPts} pts`]
    ]),
    para('', { after: 120 })
  ];

  // Days 1 to 20
  for (let day = 1; day <= 20; day++) {
    const entry = byDay.get(day);
    const dateStr = entry && entry.date ? formatLongDate(entry.date) : 'No date recorded';
    const eventTag = entry && entry.event ? ` • ${entry.event}` : '';
    const ptsTag = entry && Number(entry.points_awarded) > 0 ? `  [+${entry.points_awarded} pts]` : '';

    bodyParts.push(
      para(
        run(`DAY ${day} `, { bold: true, size: 23, color: 'FFC400' }) +
        run(`— ${dateStr}${eventTag}${ptsTag}`, { bold: true, size: 21, color: 'FFFFFF' }),
        { before: 160, after: 80, shading: '111827' }
      )
    );

    const taskText = entry && entry.text && entry.text.trim()
      ? entry.text.trim()
      : 'No task description submitted for this day.';
    for (const line of taskText.split(/\r?\n/)) {
      bodyParts.push(para(run(line || ' ', { size: 21, color: '111111' }), { align: 'both', after: 60 }));
    }

    // Fetch & embed photos for this day (2 per row inside a clean borderless grid)
    const photoPaths = (entry && Array.isArray(entry.photos)) ? entry.photos.slice(0, 5) : [];
    if (photoPaths.length && typeof fetchPhotoBuffer === 'function') {
      const dayDrawings = [];
      for (const p of photoPaths) {
        try {
          const buf = await fetchPhotoBuffer(p);
          const meta = imageMeta(buf);
          if (!meta) continue;
          imgCounter++;
          const rId = `rIdImg${imgCounter}`;
          const fileName = `image${imgCounter}.${meta.ext}`;
          mediaFiles.push({ name: `word/media/${fileName}`, rId, data: buf, ext: meta.ext });

          // Fit cleanly within 2.85" wide x 2.15" tall (preserving aspect ratio)
          const maxW = 2600000; // ~2.84 in
          const maxH = 1960000; // ~2.14 in
          const scale = Math.min(maxW / meta.w, maxH / meta.h);
          const cx = Math.max(400000, Math.round(meta.w * scale));
          const cy = Math.max(300000, Math.round(meta.h * scale));
          dayDrawings.push(drawingRun(rId, imgCounter + 10, cx, cy, `Day ${day} Photo ${dayDrawings.length + 1}`));
        } catch { /* skip unreadable photo */ }
      }
      if (dayDrawings.length) {
        for (let i = 0; i < dayDrawings.length; i += 2) {
          const pair = dayDrawings.slice(i, i + 2).join(run('   ', { size: 16 }));
          bodyParts.push(para(pair, { align: 'center', before: 40, after: 100 }));
        }
      }
    }
  }

  // Official Sign-off Footer
  bodyParts.push(
    para('', { before: 240, after: 80 }),
    `<w:tbl><w:tblPr><w:tblW w:w="9000" w:type="dxa"/><w:tblBorders><w:top w:val="none"/><w:left w:val="none"/><w:bottom w:val="none"/><w:right w:val="none"/><w:insideH w:val="none"/><w:insideV w:val="none"/></w:tblBorders></w:tblPr><w:tblGrid><w:gridCol w:w="4500"/><w:gridCol w:w="4500"/></w:tblGrid><w:tr>` +
    `<w:tc><w:tcPr><w:tcW w:w="4500" w:type="dxa"/></w:tcPr>${para(run('Prepared by:', { italic: true, size: 19, color: '475569' }), { align: 'center', after: 280 })}${para(run('____________________________________', { bold: true, size: 19 }), { align: 'center', after: 20 })}${para(run(String(profile.name || '').toUpperCase(), { bold: true, size: 20 }), { align: 'center', after: 20 })}${para(run(`SPES Beneficiary • ${profile.spes_id || ''}`, { size: 18, color: '475569' }), { align: 'center', after: 0 })}</w:tc>` +
    `<w:tc><w:tcPr><w:tcW w:w="4500" w:type="dxa"/></w:tcPr>${para(run('Verified & Noted by:', { italic: true, size: 19, color: '475569' }), { align: 'center', after: 280 })}${para(run('____________________________________', { bold: true, size: 19 }), { align: 'center', after: 20 })}${para(run('JAY O. DAYANGHIRANG', { bold: true, size: 20 }), { align: 'center', after: 20 })}${para(run('PESO Officer In-Charge • Davao Oriental', { size: 18, color: '475569' }), { align: 'center', after: 0 })}</w:tc>` +
    `</w:tr></w:tbl>`
  );

  const hasPng = mediaFiles.some(m => m.ext === 'png');
  const hasJpg = mediaFiles.some(m => m.ext === 'jpg');

  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  ${hasPng ? '<Default Extension="png" ContentType="image/png"/>' : ''}
  ${hasJpg ? '<Default Extension="jpg" ContentType="image/jpeg"/>' : ''}
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`;

  const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

  const docRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${mediaFiles.map(m => `<Relationship Id="${m.rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="${m.name.replace('word/', '')}"/>`).join('\n  ')}
</Relationships>`;

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    ${bodyParts.join('\n    ')}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1260" w:right="1260" w:bottom="1260" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>`;

  return buildZip([
    { name: '[Content_Types].xml', data: contentTypes },
    { name: '_rels/.rels', data: rootRels },
    { name: 'word/_rels/document.xml.rels', data: docRels },
    { name: 'word/document.xml', data: documentXml },
    ...mediaFiles.map(m => ({ name: m.name, data: m.data }))
  ]);
}

module.exports = { buildJournalDocx };
