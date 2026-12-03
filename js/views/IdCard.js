// Unified SPES ID & Attendance QR Pass Generator — Executive Black/Gold/White Front & Back preview + 300-DPI PNG downloads.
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
    const nickTxt = d.nickname ? `"${d.nickname.toUpperCase()}" · SPES Beneficiary` : 'SPES Beneficiary';
    return `<div class="card idc-wrap">
      <div class="ch">
        <div>
          <h2 style="margin:0">My SPES ID &amp; Attendance QR Pass</h2>
          <p class="muted" style="margin:.2rem 0 0">Your official Front &amp; Back SPES ID card with your scannable Attendance QR Code built right in. Show the Front QR to the Administrator's scanner for instant Time-In / Time-Out.</p>
        </div>
        <span class="tag gold">${this.e(d.spesId)}</span>
      </div>

      <div class="idc-stage">
        <!-- FRONT CARD (Executive Black / Gold / White V-Chevron + Embedded QR) -->
        <div class="idc-col">
          <span class="idc-side-lbl">FRONT · WITH ATTENDANCE QR</span>
          <div class="idc-card idc-front">
            <div class="idc-slot" aria-hidden="true"></div>
            <div class="idc-hero">
              <div class="idc-brand">
                <img src="img/seal-dvo.png" alt="Davao Oriental Seal">
                <div class="idc-brand-txt">
                  <small>REPUBLIC OF THE PHILIPPINES</small>
                  <b>PESO DAVAO ORIENTAL</b>
                  <span>SPES BENEFICIARY</span>
                </div>
                <img src="img/logo-peso.png" alt="PESO Logo">
              </div>
              <svg class="idc-chev-top" viewBox="0 0 280 78" preserveAspectRatio="none" aria-hidden="true">
                <polygon points="0,0 140,68 280,0 280,78 0,78" fill="#ffffff"/>
                <polyline points="0,2 140,68 280,2" fill="none" stroke="#ffc400" stroke-width="9"/>
                <polyline points="0,15 140,78 280,15" fill="none" stroke="#111111" stroke-width="2" opacity="0.08"/>
              </svg>
            </div>

            <div class="idc-avatar-ring">
              ${d.photo ? `<img src="${d.photo}" alt="Formal ID photo">` : `<div class="idc-photo-empty">Upload<br>Photo</div>`}
            </div>

            <div class="idc-front-body">
              <div class="idc-fullname">${this.e((d.fullName || 'COMPLETE NAME').toUpperCase())}</div>
              <div class="idc-role">${this.e(nickTxt)}</div>

              <div class="idc-meta-tbl">
                <div><span>ID No</span><i>:</i><b>${this.e(d.spesId)}</b></div>
                <div><span>Batch</span><i>:</i><b>${this.e(d.batch)}</b></div>
                <div><span>Contact</span><i>:</i><b>${this.e(d.contact || '—')}</b></div>
                <div><span>Valid Thru</span><i>:</i><b>${this.e((d.effectivity || 'JUNE - JULY 2026').toUpperCase())}</b></div>
              </div>

              <div class="idc-qr-wrap" title="Show this QR to Admin Scanner">
                <canvas id="myQrCanvas" data-qr="${this.e(d.qrPayload)}" width="112" height="112"></canvas>
              </div>
            </div>

            <svg class="idc-chev-bot" viewBox="0 0 280 34" preserveAspectRatio="none" aria-hidden="true">
              <polygon points="0,0 140,28 280,0 280,34 0,34" fill="#0b0e14"/>
              <polyline points="0,2 140,29 280,2" fill="none" stroke="#ffc400" stroke-width="5"/>
            </svg>
          </div>
        </div>

        <!-- BACK CARD (Executive Obsidian Dark + Gold Wave) -->
        <div class="idc-col">
          <span class="idc-side-lbl">BACK · DETAILS &amp; TERMS</span>
          <div class="idc-card idc-back">
            <div class="idc-slot dark" aria-hidden="true"></div>
            <div class="idc-back-top">
              <img src="img/logo-spes.png" alt="SPES Logo">
              <b>SPES HUB</b>
              <small>PESO DAVAO ORIENTAL · ${this.e(d.spesId)}</small>
            </div>

            <div class="idc-back-content">
              <div class="idc-sec-title">BENEFICIARY DETAILS</div>
              <div class="idc-back-info">
                <div><span>Address:</span> ${this.e(d.address || 'Enter your complete address')}</div>
                <div><span>Emergency:</span> ${this.e(emgLine)} · ${this.e(d.emgContact || '09XX XXX XXXX')}</div>
              </div>

              <div class="idc-sec-title" style="margin-top:.55rem">TERMS &amp; CONDITIONS</div>
              <ul class="idc-terms">
                <li>Official property of PESO Davao Oriental (SPES).</li>
                <li>Must be worn and presented for QR attendance during duty hours.</li>
                <li>If lost, please inform the PESO office immediately.</li>
              </ul>

              <div class="idc-back-sig">
                <b>JAY O. DAYANGHIRANG</b>
                <span>PESO Officer In-Charge</span>
              </div>
            </div>

            <div class="idc-back-wave">
              <svg viewBox="0 0 280 46" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0,14 Q140,36 280,8 L280,46 L0,46 Z" fill="#ffc400"/>
              </svg>
              <span>spes-hub.vercel.app</span>
            </div>
          </div>
        </div>
      </div>

      <div class="row idc-dl-bar">
        <button type="button" class="btn" data-act="dl_id" data-side="both">Download Front &amp; Back (PNG)</button>
        <button type="button" class="btn alt" data-act="dl_id" data-side="front">Download Front + QR</button>
        <button type="button" class="btn alt" data-act="dl_id" data-side="back">Download Back</button>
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

  // 300-DPI Front Card PNG (Executive Black/Gold/White V-Chevron + Scannable Attendance QR)
  async renderFrontCanvas(d, imgs) {
    const W = 638, H = 1011;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');

    // Rounded card clip
    ctx.save();
    this.roundRect(ctx, 0, 0, W, H, 32);
    ctx.clip();

    // Clean white main body
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    // Top dark header with V-chevron bottom
    const topGrad = ctx.createLinearGradient(0, 0, W, 360);
    topGrad.addColorStop(0, '#090c12');
    topGrad.addColorStop(0.55, '#121722');
    topGrad.addColorStop(1, '#090c12');
    ctx.fillStyle = topGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, 250);
    ctx.lineTo(W / 2, 392);
    ctx.lineTo(0, 250);
    ctx.closePath();
    ctx.fill();

    // Bold gold V-chevron accent stripe
    ctx.strokeStyle = '#ffc400';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(-10, 246);
    ctx.lineTo(W / 2, 392);
    ctx.lineTo(W + 10, 246);
    ctx.stroke();

    // Lanyard slot cutout at top center
    ctx.fillStyle = '#e2e8f0';
    this.roundRect(ctx, W / 2 - 44, 24, 88, 16, 8);
    ctx.fill();

    // Logos & Government header
    if (imgs.dvo) ctx.drawImage(imgs.dvo, 36, 66, 94, 94);
    if (imgs.peso) ctx.drawImage(imgs.peso, W - 130, 66, 94, 94);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '700 14px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('REPUBLIC OF THE PHILIPPINES', W / 2, 84);
    ctx.fillStyle = '#ffc400';
    ctx.font = '800 24px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('PESO DAVAO ORIENTAL', W / 2, 116);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 15px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('SPES BENEFICIARY', W / 2, 146);

    // Circular formal portrait photo centered on chevron apex
    const cx = W / 2, cy = 330, r = 114;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#ffc400';
    ctx.beginPath(); ctx.arc(cx, cy, r + 10, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, Math.PI * 2); ctx.fill();

    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
    if (imgs.photo) {
      const s = Math.max((r * 2) / imgs.photo.width, (r * 2) / imgs.photo.height);
      const dw = imgs.photo.width * s, dh = imgs.photo.height * s;
      ctx.drawImage(imgs.photo, cx - dw / 2, cy - dh / 2, dw, dh);
    } else {
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      ctx.fillStyle = '#64748b';
      ctx.font = '700 20px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText('FORMAL PHOTO', cx, cy);
    }
    ctx.restore();

    // Beneficiary Name & Nickname/Role
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 30px "Plus Jakarta Sans", Arial, sans-serif';
    this.wrapText(ctx, (d.fullName || 'COMPLETE NAME').toUpperCase(), cx, 496, 540, 36, 2);

    const nickTxt = d.nickname ? `"${d.nickname.toUpperCase()}"  ·  SPES Beneficiary` : 'SPES Beneficiary';
    ctx.fillStyle = '#b45309';
    ctx.font = '700 20px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(nickTxt, cx, 550);

    // Clean aligned two-column info table (ID No, Batch, Contact, Valid Thru)
    const rows = [
      ['ID No', d.spesId],
      ['Batch', d.batch],
      ['Contact', d.contact || '—'],
      ['Valid Thru', (d.effectivity || 'JUNE - JULY 2026').toUpperCase()]
    ];
    let ry = 602;
    ctx.textBaseline = 'middle';
    for (const [lbl, val] of rows) {
      ctx.textAlign = 'left';
      ctx.fillStyle = '#475569';
      ctx.font = '700 20px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText(lbl, 94, ry);
      ctx.fillText(':', 232, ry);
      ctx.fillStyle = '#0f172a';
      ctx.font = '800 20px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText(String(val || '—').slice(0, 26), 252, ry);
      ry += 34;
    }

    // Crisp Scannable Attendance QR Code centered below info table
    if (SPES.QrView && typeof SPES.QrView.drawQrOnCanvas === 'function') {
      const qrC = document.createElement('canvas');
      SPES.QrView.drawQrOnCanvas(qrC, d.qrPayload, 200);
      const qx = (W - qrC.width) / 2, qy = 736;
      ctx.fillStyle = '#ffffff';
      this.roundRect(ctx, qx - 8, qy - 8, qrC.width + 16, qrC.height + 16, 14);
      ctx.fill();
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.drawImage(qrC, qx, qy);
    }

    // Bottom dark + gold V-chevron footer
    ctx.fillStyle = '#0b0e14';
    ctx.beginPath();
    ctx.moveTo(0, H - 72);
    ctx.lineTo(W / 2, H - 18);
    ctx.lineTo(W, H - 72);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#ffc400';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(-6, H - 70);
    ctx.lineTo(W / 2, H - 16);
    ctx.lineTo(W + 6, H - 70);
    ctx.stroke();

    ctx.restore();
    return c;
  },

  // 300-DPI Back Card PNG (Executive Obsidian Dark + Gold Wave)
  async renderBackCanvas(d, imgs) {
    const W = 638, H = 1011;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');

    ctx.save();
    this.roundRect(ctx, 0, 0, W, H, 32);
    ctx.clip();

    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#090c12');
    bg.addColorStop(0.55, '#111622');
    bg.addColorStop(1, '#090c12');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Lanyard slot cutout
    ctx.fillStyle = '#334155';
    this.roundRect(ctx, W / 2 - 44, 24, 88, 16, 8);
    ctx.fill();

    // SPES Logo + Brand
    if (imgs.spes) ctx.drawImage(imgs.spes, W / 2 - 56, 66, 112, 112);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffc400';
    ctx.font = '800 32px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('SPES HUB', W / 2, 206);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '700 17px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(`PESO DAVAO ORIENTAL  ·  ${d.spesId}`, W / 2, 238);

    // Subtle divider
    ctx.strokeStyle = 'rgba(255,196,0,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(64, 270); ctx.lineTo(W - 64, 270); ctx.stroke();

    // Beneficiary & Emergency Details
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffc400';
    ctx.font = '800 20px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('BENEFICIARY & EMERGENCY DETAILS', 64, 312);

    const emgLine = d.emgName ? (d.emgRel ? `${d.emgName} (${d.emgRel})` : d.emgName) : '—';
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    this.roundRect(ctx, 56, 336, W - 112, 178, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,196,0,0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 19px "Plus Jakarta Sans", Arial, sans-serif';
    this.wrapText(ctx, `Address: ${d.address || '—'}`, 78, 372, W - 156, 26, 2, 'left');
    this.wrapText(ctx, `Contact: ${d.contact || '—'}`, 78, 434, W - 156, 26, 1, 'left');
    this.wrapText(ctx, `Emergency: ${emgLine} · ${d.emgContact || '—'}`, 78, 470, W - 156, 26, 2, 'left');

    // Terms & Conditions
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffc400';
    ctx.font = '800 20px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('TERMS & CONDITIONS', 64, 564);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 19px "Plus Jakarta Sans", Arial, sans-serif';
    const terms = [
      '• This card is the official property of PESO Davao Oriental (SPES).',
      '• Must be worn and presented for QR attendance during duty hours.',
      '• If lost, please inform the PESO office immediately.'
    ];
    let ty = 602;
    for (const t of terms) {
      const n = this.wrapText(ctx, t, 64, ty, W - 128, 26, 2, 'left');
      ty += n * 26 + 14;
    }

    // Authorised Signature
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 26px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('JAY O. DAYANGHIRANG', W / 2, 812);
    ctx.fillStyle = '#ffc400';
    ctx.fillRect(W / 2 - 150, 834, 300, 3);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 18px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('PESO Officer In-Charge · Authorised Signature', W / 2, 858);

    // Curved Gold Bottom Wave
    const wGrad = ctx.createLinearGradient(0, H - 110, W, H);
    wGrad.addColorStop(0, '#eab308');
    wGrad.addColorStop(0.5, '#ffc400');
    wGrad.addColorStop(1, '#f59e0b');
    ctx.fillStyle = wGrad;
    ctx.beginPath();
    ctx.moveTo(0, H - 96);
    ctx.quadraticCurveTo(W / 2, H - 46, W, H - 110);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#090c12';
    ctx.font = '800 22px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('spes-hub.vercel.app', W / 2, H - 36);

    ctx.restore();
    return c;
  },

  async download(u, side = 'both') {
    const d = this.dataOf(u);
    const [dvo, peso, spes, photo] = await Promise.all([
      this.loadImg('img/seal-dvo.png'),
      this.loadImg('img/logo-peso.png'),
      this.loadImg('img/logo-spes.png'),
      this.loadImg(d.photo)
    ]);
    const imgs = { dvo, peso, spes, photo };
    let out, name;
    const slug = (d.spesId || 'SPES-ID').replace(/[^A-Za-z0-9_-]/g, '');

    if (side === 'front') {
      out = await this.renderFrontCanvas(d, imgs);
      name = `${slug}-ID-QR-FRONT.png`;
    } else if (side === 'back') {
      out = await this.renderBackCanvas(d, imgs);
      name = `${slug}-ID-BACK.png`;
    } else {
      const f = await this.renderFrontCanvas(d, imgs);
      const b = await this.renderBackCanvas(d, imgs);
      out = document.createElement('canvas');
      out.width = f.width * 2 + 84;
      out.height = f.height + 64;
      const ctx = out.getContext('2d');
      ctx.fillStyle = '#f8fafc';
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
