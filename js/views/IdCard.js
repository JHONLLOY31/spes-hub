// Unified Formal SPES ID & Attendance QR Pass — Golden Yellow, White & Pure Black.
// Front: Formal Government Header, V-Chevron, Circular Photo, Nickname, Complete Name, PESO Officer In-Charge.
// Back: SPES Logo, Address, Contact, Emergency Contact, Scannable Attendance QR Code, Effectivity of Duty.
window.SPES = window.SPES || {};

SPES.IdCard = {
  e(s) { return SPES.View.esc(s || ''); },

  dataOf(u) {
    const c = (u && u.settings && u.settings.idCard) || {};
    const pis = (u && u.pis) || {};
    return {
      fullName: (c.fullName || (u && u.name) || '').trim(),
      nickname: (c.nickname || '').trim(),
      address: (c.address || pis.address || '').trim(),
      contact: (c.contact || pis.mobile || '').trim(),
      emgName: (c.emgName || '').trim(),
      emgRel: (c.emgRel || '').trim(),
      emgContact: (c.emgContact || '').trim(),
      effectivity: (c.effectivity || '').trim(),
      photo: c.photo || (u && u.avatar) || '',
      spesId: (u && u.spesId) || 'SPES-2026-0001',
      batch: (u && u.batch) || '—',
      qrPayload: (SPES.QrView && u) ? SPES.QrView.payloadOf(u) : `SPESQR:${(u && u.spesId) || 'NONE'}:${(u && u.id) || ''}`
    };
  },

  section(u) {
    const d = this.dataOf(u);
    const emgLine = d.emgName ? (d.emgRel ? `${d.emgName} (${d.emgRel})` : d.emgName) : '—';
    const nick = (d.nickname || d.fullName.split(' ')[0] || 'NICKNAME').toUpperCase();
    return `<div class="card idc-wrap">
      <div class="ch">
        <div>
          <h2 style="margin:0">My SPES ID &amp; Attendance QR Pass</h2>
          <p class="muted" style="margin:.2rem 0 0">Official Front &amp; Back SPES Beneficiary ID card with your scannable Attendance QR Code built into the back. Present the Back QR to the Administrator's scanner for instant Time-In / Time-Out.</p>
        </div>
        <span class="tag gold">${this.e(d.spesId)}</span>
      </div>

      <div class="idc-stage">
        <!-- FRONT CARD (Formal Black / Golden Yellow / White V-Chevron + PESO Officer In-Charge) -->
        <div class="idc-col">
          <span class="idc-side-lbl">FRONT · OFFICIAL SPES ID</span>
          <div class="idc-card idc-front">
            <div class="idc-slot" aria-hidden="true"></div>
            <div class="idc-hero">
              <div class="idc-brand">
                <img src="img/seal-dvo.png?v=nbg1" alt="Davao Oriental Seal">
                <div class="idc-brand-txt">
                  <small>Republic of the Philippines</small>
                  <b>Province of Davao Oriental</b>
                  <span>Public Employment Service Office</span>
                  <em>PESO DAVAO ORIENTAL · SPES</em>
                </div>
                <img src="img/logo-peso.png?v=nbg1" alt="PESO Logo">
              </div>
              <svg class="idc-chev-top" viewBox="0 0 280 70" preserveAspectRatio="none" aria-hidden="true">
                <polygon points="0,0 140,62 280,0 280,70 0,70" fill="#ffffff"/>
                <polyline points="0,2 140,62 280,2" fill="none" stroke="#ffc400" stroke-width="9"/>
              </svg>
            </div>

            <div class="idc-avatar-ring">
              ${d.photo ? `<img src="${d.photo}" alt="Formal ID photo">` : `<div class="idc-photo-empty">Upload<br>Photo</div>`}
            </div>

            <div class="idc-front-body">
              <img class="idc-wm" src="img/logo-spes.png?v=nbg1" alt="" aria-hidden="true">
              <div class="idc-nick">${this.e(nick)}</div>
              <div class="idc-fullname">${this.e((d.fullName || 'COMPLETE NAME').toUpperCase())}</div>
              <div class="idc-role">SPES BENEFICIARY · ${this.e(d.spesId)}</div>

              <div class="idc-sig">
                <b>JAY O. DAYANGHIRANG</b>
                <span>PESO Officer In-Charge</span>
              </div>
            </div>

            <svg class="idc-chev-bot" viewBox="0 0 280 34" preserveAspectRatio="none" aria-hidden="true">
              <polygon points="0,0 140,28 280,0 280,34 0,34" fill="#111111"/>
              <polyline points="0,2 140,29 280,2" fill="none" stroke="#ffc400" stroke-width="5"/>
            </svg>
          </div>
        </div>

        <!-- BACK CARD (Formal Golden Yellow / Black / White + Scannable Attendance QR Code) -->
        <div class="idc-col">
          <span class="idc-side-lbl">BACK · DETAILS &amp; ATTENDANCE QR</span>
          <div class="idc-card idc-back">
            <div class="idc-slot dark" aria-hidden="true"></div>
            <div class="idc-back-head">
              <img src="img/logo-spes.png?v=nbg1" alt="SPES Logo">
              <div>
                <b>SPES BENEFICIARY ID</b>
                <small>ID No.: ${this.e(d.spesId)} · PESO Davao Oriental</small>
              </div>
            </div>

            <div class="idc-back-body">
              <img class="idc-wm" src="img/logo-spes.png?v=nbg1" alt="" aria-hidden="true">
              <div class="idc-fld">
                <span>ADDRESS:</span>
                <div class="idc-box">${this.e(d.address || 'Enter your complete address')}</div>
              </div>
              <div class="idc-fld">
                <span>CONTACT NUMBER:</span>
                <div class="idc-box">${this.e(d.contact || '09XX XXX XXXX')}</div>
              </div>
              <div class="idc-fld">
                <span>IN CASE OF EMERGENCY, CONTACT:</span>
                <div class="idc-box">${this.e(emgLine)} · ${this.e(d.emgContact || '09XX XXX XXXX')}</div>
              </div>

              <div class="idc-qr-card" title="Show this QR to Admin Scanner">
                <canvas id="myQrCanvas" data-qr="${this.e(d.qrPayload)}" width="110" height="110"></canvas>
                <div class="idc-qr-txt">
                  <b>ATTENDANCE QR</b>
                  <small>Scan at Duty Station</small>
                  <span>Batch: ${this.e(d.batch)}</span>
                </div>
              </div>
            </div>

            <div class="idc-back-wave">
              <svg viewBox="0 0 280 54" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0,12 Q140,32 280,8 L280,54 L0,54 Z" fill="#111111"/>
                <path d="M0,12 Q140,32 280,8" fill="none" stroke="#ffffff" stroke-width="3"/>
              </svg>
              <div class="idc-foot-txt">
                <small>Effectivity of Duty</small>
                <b>${this.e((d.effectivity || 'JUNE - JULY 2026').toUpperCase())}</b>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="row idc-dl-bar">
        <button type="button" class="btn" data-act="dl_id" data-side="both">Download Front &amp; Back (PNG)</button>
        <button type="button" class="btn alt" data-act="dl_id" data-side="front">Download Front Only</button>
        <button type="button" class="btn alt" data-act="dl_id" data-side="back">Download Back + QR</button>
      </div>

      <form data-form="idcard" class="idc-form">
        <h3 style="margin:1.1rem 0 .4rem">ID Card Details</h3>
        <div class="idc-photo-row">
          <label class="btn alt avl" style="margin:0">Upload Formal ID Photo<input type="file" class="idpick" accept="image/*" hidden></label>
          <span class="muted">Uses your profile photo automatically if you don't upload a separate formal photo.</span>
        </div>
        <div class="idc-grid">
          <div><label>Complete Name</label><input name="fullName" required value="${this.e(d.fullName)}" placeholder="e.g. Jhon Lloyd G. Javilles"></div>
          <div><label>Nickname</label><input name="nickname" required value="${this.e(d.nickname)}" placeholder="e.g. Jhong"></div>
          <div style="grid-column:1/-1"><label>Address</label><input name="address" required value="${this.e(d.address)}" placeholder="e.g. Camansi, Brgy. Badas, Mati City, Davao Oriental"></div>
          <div><label>Contact Number</label><input name="contact" required value="${this.e(d.contact)}" placeholder="e.g. 0965 935 0905"></div>
          <div><label>Effectivity of Duty</label><input name="effectivity" required value="${this.e(d.effectivity)}" placeholder="e.g. JUNE - JULY 2026"></div>
          <div><label>Emergency Contact Name</label><input name="emgName" required value="${this.e(d.emgName)}" placeholder="e.g. Evangeline Javilles"></div>
          <div><label>Relationship</label><input name="emgRel" required value="${this.e(d.emgRel)}" placeholder="e.g. Mother / Father / Guardian"></div>
          <div><label>Emergency Contact Number</label><input name="emgContact" required value="${this.e(d.emgContact)}" placeholder="e.g. 0997 825 0965"></div>
        </div>
        <button class="btn" type="submit">Save ID Card Details</button>
      </form>
    </div>`;
  },

  loadImg(src) {
    return new Promise(resolve => {
      if (!src) return resolve(null);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  },

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  },

  wrapText(ctx, text, x, y, maxW, lineH, maxLines = 3, align = 'center') {
    const words = String(text || '—').split(/\s+/);
    const lines = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? cur + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; }
      else cur = test;
    }
    if (cur) lines.push(cur);
    const shown = lines.slice(0, maxLines);
    ctx.textAlign = align;
    const startY = align === 'center' ? y - ((shown.length - 1) * lineH) / 2 : y;
    shown.forEach((ln, i) => ctx.fillText(ln, x, startY + i * lineH));
    return shown.length;
  },

  drawChevronPattern(ctx, x, y, w, h) {
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.strokeStyle = 'rgba(17,17,17,0.055)';
    ctx.lineWidth = 2;
    for (let row = y - 20; row < y + h + 40; row += 36) {
      ctx.beginPath();
      for (let col = x - 20; col < x + w + 40; col += 48) {
        ctx.moveTo(col, row + 16);
        ctx.lineTo(col + 24, row);
        ctx.lineTo(col + 48, row + 16);
      }
      ctx.stroke();
    }
    ctx.restore();
  },

  // 300-DPI Front Card PNG (Pure Black / Golden Yellow / White V-Chevron + PESO Officer In-Charge)
  async renderFrontCanvas(d, imgs) {
    const W = 638, H = 1011;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');

    ctx.save();
    this.roundRect(ctx, 0, 0, W, H, 32);
    ctx.clip();

    // Crisp White body
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    // Subtle SPES watermark in white body
    if (imgs.spes) {
      ctx.save();
      ctx.globalAlpha = 0.08;
      ctx.drawImage(imgs.spes, (W - 380) / 2, 430, 380, 380);
      ctx.restore();
    }

    // Pure Black top header with executive V-chevron
    ctx.fillStyle = '#111111';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, 232);
    ctx.lineTo(W / 2, 326);
    ctx.lineTo(0, 232);
    ctx.closePath();
    ctx.fill();

    // Bold Golden Yellow V-chevron accent stripe
    ctx.strokeStyle = '#ffc400';
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(-10, 228);
    ctx.lineTo(W / 2, 326);
    ctx.lineTo(W + 10, 228);
    ctx.stroke();

    // Lanyard slot cutout
    ctx.fillStyle = '#e5e7eb';
    this.roundRect(ctx, W / 2 - 44, 22, 88, 15, 8);
    ctx.fill();

    // Transparent Logos & Formal Government Header (cleanly organized above photo with zero overlap)
    if (imgs.dvo) ctx.drawImage(imgs.dvo, 30, 62, 92, 92);
    if (imgs.peso) ctx.drawImage(imgs.peso, W - 122, 62, 92, 92);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e5e7eb';
    ctx.font = '600 16px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('Republic of the Philippines', W / 2, 70);
    ctx.fillStyle = '#ffc400';
    ctx.font = '800 23px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('Province of Davao Oriental', W / 2, 100);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 15px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('Public Employment Service Office', W / 2, 126);
    ctx.fillStyle = 'rgba(255,196,0,0.4)';
    ctx.fillRect(W / 2 - 140, 144, 280, 1.5);
    ctx.fillStyle = '#ffc400';
    ctx.font = '800 15px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('PESO DAVAO ORIENTAL  ·  SPES', W / 2, 162);

    // Bigger, Perfectly Centered Circular Formal Portrait Photo lowered cleanly below the golden V-chevron
    const cx = W / 2, cy = 390, r = 152;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.26)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#ffc400';
    ctx.beginPath(); ctx.arc(cx, cy, r + 11, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#111111';
    ctx.beginPath(); ctx.arc(cx, cy, r + 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(cx, cy, r + 2, 0, Math.PI * 2); ctx.fill();

    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
    if (imgs.photo) {
      const s = Math.max((r * 2) / imgs.photo.width, (r * 2) / imgs.photo.height);
      const dw = imgs.photo.width * s, dh = imgs.photo.height * s;
      ctx.drawImage(imgs.photo, cx - dw / 2, cy - dh / 2, dw, dh);
    } else {
      ctx.fillStyle = '#f3f4f6';
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      ctx.fillStyle = '#6b7280';
      ctx.font = '700 22px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText('FORMAL PHOTO', cx, cy);
    }
    ctx.restore();

    // Nickname Pure Black Pill with Golden Yellow Text
    const nick = (d.nickname || d.fullName.split(' ')[0] || 'NICKNAME').toUpperCase();
    ctx.fillStyle = '#111111';
    this.roundRect(ctx, cx - 170, 578, 340, 56, 28);
    ctx.fill();
    ctx.fillStyle = '#ffc400';
    ctx.font = '800 32px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(nick.slice(0, 18), cx, 607);

    // Complete Name & SPES Beneficiary ID
    ctx.fillStyle = '#111111';
    ctx.font = '800 28px "Plus Jakarta Sans", Arial, sans-serif';
    this.wrapText(ctx, (d.fullName || 'COMPLETE NAME').toUpperCase(), cx, 676, 540, 32, 2);

    ctx.fillStyle = '#333333';
    ctx.font = '700 18px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(`SPES BENEFICIARY  ·  ${d.spesId}`, cx, 730);

    // Formal PESO Officer In-Charge Signatory Box (IN FRONT)
    ctx.fillStyle = '#ffffff';
    this.roundRect(ctx, cx - 224, 774, 448, 114, 18);
    ctx.fill();
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.fillStyle = '#111111';
    ctx.font = '800 25px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('JAY O. DAYANGHIRANG', cx, 816);
    ctx.fillStyle = '#ffc400';
    ctx.fillRect(cx - 160, 836, 320, 4);
    ctx.fillStyle = '#111111';
    ctx.font = '600 18px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('PESO Officer In-Charge', cx, 862);

    // Bottom Pure Black + Golden Yellow V-Chevron Footer
    ctx.fillStyle = '#111111';
    ctx.beginPath();
    ctx.moveTo(0, H - 72);
    ctx.lineTo(W / 2, H - 16);
    ctx.lineTo(W, H - 72);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#ffc400';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(-6, H - 70);
    ctx.lineTo(W / 2, H - 14);
    ctx.lineTo(W + 6, H - 70);
    ctx.stroke();

    ctx.restore();
    return c;
  },

  // 300-DPI Back Card PNG (Golden Yellow / Pure Black / White + Scannable Attendance QR Code)
  async renderBackCanvas(d, imgs) {
    const W = 638, H = 1011;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');

    ctx.save();
    this.roundRect(ctx, 0, 0, W, H, 32);
    ctx.clip();

    // Golden Yellow main body
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#ffd84d');
    bg.addColorStop(0.55, '#ffc400');
    bg.addColorStop(1, '#e6aa00');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    this.drawChevronPattern(ctx, 0, 140, W, H - 250);

    // Subtle SPES watermark
    if (imgs.spes) {
      ctx.save();
      ctx.globalAlpha = 0.11;
      ctx.drawImage(imgs.spes, (W - 420) / 2, 230, 420, 420);
      ctx.restore();
    }

    // Pure Black top header
    ctx.fillStyle = '#111111';
    ctx.fillRect(0, 0, W, 148);
    ctx.fillStyle = '#333333';
    this.roundRect(ctx, W / 2 - 44, 18, 88, 14, 7);
    ctx.fill();

    if (imgs.spes) ctx.drawImage(imgs.spes, 34, 48, 84, 84);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffc400';
    ctx.font = '800 26px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('SPES BENEFICIARY ID', 136, 76);
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 18px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(`ID No.: ${d.spesId}  ·  PESO Davao Oriental`, 136, 110);

    // Formal White boxes on Golden Yellow
    const drawField = (label, val, y, boxH) => {
      ctx.textAlign = 'left';
      ctx.fillStyle = '#111111';
      ctx.font = '800 20px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText(label, 48, y);
      ctx.fillStyle = '#ffffff';
      this.roundRect(ctx, 44, y + 18, W - 88, boxH, 14);
      ctx.fill();
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#111111';
      ctx.font = '700 22px "Plus Jakarta Sans", Arial, sans-serif';
      this.wrapText(ctx, val || '—', W / 2, y + 18 + boxH / 2, W - 124, 27, 2);
    };

    const emgLine = d.emgName ? (d.emgRel ? `${d.emgName} (${d.emgRel})` : d.emgName) : '—';
    drawField('ADDRESS:', d.address, 186, 86);
    drawField('CONTACT NUMBER:', d.contact, 326, 68);
    drawField('IN CASE OF EMERGENCY, CONTACT:', `${emgLine}  ·  ${d.emgContact || '—'}`, 448, 82);

    // Scannable Attendance QR Pass Card (IN THE BACK)
    ctx.fillStyle = '#ffffff';
    this.roundRect(ctx, 44, 584, W - 88, 250, 18);
    ctx.fill();
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    if (SPES.QrView && typeof SPES.QrView.drawQrOnCanvas === 'function') {
      const qrC = document.createElement('canvas');
      SPES.QrView.drawQrOnCanvas(qrC, d.qrPayload, 210);
      ctx.drawImage(qrC, 68, 604);
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = '#111111';
    ctx.font = '800 25px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('ATTENDANCE QR', 302, 658);
    ctx.fillStyle = '#b45309';
    ctx.font = '800 18px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(`BATCH: ${d.batch}`, 302, 694);
    ctx.fillStyle = '#333333';
    ctx.font = '600 18px "Plus Jakarta Sans", Arial, sans-serif';
    this.wrapText(ctx, 'Present to Admin QR Scanner for instant Time-In & Time-Out.', 302, 742, 266, 25, 3, 'left');

    // Pure Black Curved Wave Footer (Effectivity of Duty)
    ctx.fillStyle = '#111111';
    ctx.beginPath();
    ctx.moveTo(0, H - 124);
    ctx.quadraticCurveTo(W / 2, H - 82, W, H - 134);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, H - 124);
    ctx.quadraticCurveTo(W / 2, H - 82, W, H - 134);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 19px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('Effectivity of Duty', W / 2, H - 72);
    ctx.fillStyle = '#ffc400';
    ctx.font = '800 28px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText((d.effectivity || 'JUNE - JULY 2026').toUpperCase(), W / 2, H - 34);

    ctx.restore();
    return c;
  },

  async download(u, side = 'both') {
    const d = this.dataOf(u);
    const [dvo, peso, spes, photo] = await Promise.all([
      this.loadImg('img/seal-dvo.png?v=nbg1'),
      this.loadImg('img/logo-peso.png?v=nbg1'),
      this.loadImg('img/logo-spes.png?v=nbg1'),
      this.loadImg(d.photo)
    ]);
    const imgs = { dvo, peso, spes, photo };
    let out, name;
    const slug = (d.spesId || 'SPES-ID').replace(/[^A-Za-z0-9_-]/g, '');

    if (side === 'front') {
      out = await this.renderFrontCanvas(d, imgs);
      name = `${slug}-ID-FRONT.png`;
    } else if (side === 'back') {
      out = await this.renderBackCanvas(d, imgs);
      name = `${slug}-ID-QR-BACK.png`;
    } else {
      const f = await this.renderFrontCanvas(d, imgs);
      const b = await this.renderBackCanvas(d, imgs);
      out = document.createElement('canvas');
      out.width = f.width * 2 + 84;
      out.height = f.height + 64;
      const ctx = out.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, out.width, out.height);
      ctx.drawImage(f, 28, 32);
      ctx.drawImage(b, f.width + 56, 32);
      name = `${slug}-SPES-ID-QR.png`;
    }

    const a = document.createElement('a');
    a.download = name;
    a.href = out.toDataURL('image/png');
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
};
