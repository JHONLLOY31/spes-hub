SPES.GameView = {
  e(s) { return SPES.View.esc(s); },
  // 20 crisp vector SVG paths rendered inside frosted glassmorphism icon tiles
  SVG_PATHS: [
    '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2M3 12h18"/>', // 1. Briefcase
    '<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>', // 2. Document
    '<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><path d="M8 13h8"/>', // 3. Filing/Folder
    '<path d="M16 11a3 3 0 100-6 3 3 0 000 6zM8 11a3 3 0 100-6 3 3 0 000 6z"/><path d="M2 19a5 5 0 0110 0M12 19a5 5 0 0110 0"/>', // 4. Teamwork
    '<path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z"/><path d="M9 12l2 2 4-4"/>', // 5. Safety Shield
    '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', // 6. Mail/Comms
    '<path d="M3 21h18M5 21V9M9 21V9M15 21V9M19 21V9M2 9l10-6 10 6z"/>', // 7. Capitol/Gov
    '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', // 8. Time Mgmt
    '<circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>', // 9. True/False Check
    '<path d="M12 3v18M5 7h14M6 7l-3 6h6zM18 7l-3 6h6zM8 21h8"/>', // 10. Ethics/Scales
    '<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.7.5 1.1 1.2 1.2 2.1h4.6c.1-.9.5-1.6 1.2-2.1A6 6 0 0012 3z"/>', // 11. Guess Word/Idea
    '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 16l-5-5-4 4-3-3-6 6"/>', // 12. Type Word/Image
    '<rect x="4" y="4" width="11" height="15" rx="2"/><path d="M9 4V3a1 1 0 011-1h9a2 2 0 012 2v13a1 1 0 01-1 1h-1"/>', // 13. Match Pairs
    '<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1.2"/><circle cx="15" cy="10" r="1.2"/><circle cx="10" cy="15" r="1.2"/><path d="M15 15a2 2 0 012 2"/>', // 14. Color Match
    '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>', // 15. Word Search
    '<path d="M4 5a2 2 0 012-2h5v16H6a2 2 0 00-2 2zM20 5a2 2 0 00-2-2h-5v16h5a2 2 0 012 2z"/>', // 16. Reading/Book
    '<path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>', // 17. Unscramble
    '<path d="M12 21s-6-5.5-6-10a6 6 0 1112 0c0 4.5-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/>', // 18. Location/Pin
    '<path d="M12 2l2.4 6.5L21 9.2l-5 4.2 1.6 6.6L12 16.5 6.4 20 8 13.4l-5-4.2 6.6-.7z"/>', // 19. Heroes/Star
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18"/>' // 20. World/Globe
  ],
  glassIcon(i) {
    const p = this.SVG_PATHS[i] || this.SVG_PATHS[0];
    return `<svg class="gi-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  },
  LAB: { 8: 'True or False', 9: 'True or False', 10: 'Guess the word', 11: 'Type the word', 12: 'Match pairs', 13: 'Color match', 14: 'Find the words', 16: 'Unscramble', 18: 'Guess the name' },
  mute() {
    const ic = SPES.Sound.on
      ? '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 010 7M19 5a9 9 0 010 14"/></svg>'
      : '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';
    return `<button class="back" style="margin:0" data-act="mute">${ic}${SPES.Sound.on ? 'Sound on' : 'Sound off'}</button>`;
  },

  lobby(G, u) {
    const pr = G.userProgress(u.id), done = G.completed(u.id);
    return `<div class="ghead"><div><h1>Learning games</h1><p class="muted">Every correct answer gives +20 points and every wrong answer takes away 1, instantly.</p></div>${this.mute()}<div class="pill"><span>Total points</span><b id="tp">${G.total(u.id)}</b></div></div>
      <div class="bar"><i style="width:${done * 5}%"></i></div>
      <p class="muted">${done} of 20 rooms complete ${G.hasCertificate(u.id) ? '· <button class="link" data-act="cert">View certificate</button>' : ''}</p>
      <div class="tiles">${G.TITLES.map((t, i) => {
        const r = pr[i], open = G.isOpen(i), ok = r && r.done;
        return `<button class="gt ${ok ? 'done' : ''} ${open ? '' : 'soon'}" ${open ? `data-act="open" data-room="${i}"` : 'disabled'}><span class="gi">${this.glassIcon(i)}</span><small>Room ${i + 1}</small><b>${t}</b><em>${ok ? r.score + ' pts · replay' : open ? (this.LAB[i] || 'Quiz') : 'Coming soon'}</em></button>`;
      }).join('')}</div>`;
  },

  play(p, G, u) {
    const x = (G.QUESTIONS[p.room] || [])[p.i];
    let body;
    if (p.kind === 'memory') body = this.memory(p);
    else if (p.kind === 'search') body = this.search(p);
    else body = `<div class="prog"><i style="width:${p.i * 10}%"></i></div><p class="muted">Question ${p.i + 1} of 10</p>` + (p.kind === 'type' ? this.type(x, p.fb) : this.mc(x, p.fb))
      + (p.fb ? `<button class="btn" data-act="next">${p.i === 9 ? 'Finish room' : 'Next'}</button>` : '');
    return `${SPES.View.back('quit', 'Rooms')}<div class="hud"><div><small>Room ${p.room + 1}</small><b>${G.TITLES[p.room]}</b></div>${this.mute()}
      <div class="pill"><span>This room</span><b id="rp">${p.pts}</b></div><div class="pill"><span>Total</span><b id="tp">${G.total(u.id)}</b></div></div><div class="stage">${body}</div>`;
  },

  mc(x, fb) {
    return `${x.prompt ? `<p class="muted">${x.prompt}</p>` : ''}<h2 class="qtxt" ${x.ink ? `style="color:${x.ink};font-size:3rem;text-align:center"` : ''}>${this.e(x.q)}</h2>
      <div class="opts">${x.o.map((o, k) => `<button class="opt3 ${fb ? (k === x.a ? 'right' : k === fb.pick ? 'wrong' : '') : ''}" ${fb ? 'disabled' : ''} data-act="answer" data-i="${k}">${this.e(o)}</button>`).join('')}</div>
      ${fb ? `<p class="fb ${fb.ok ? 'g' : 'r'}">${fb.ok ? '+20 points!' : '−1 point'}</p>` : ''}`;
  },
  type(x, fb) {
    return `<p class="muted">${x.prompt}</p><h2 class="qtxt big">${this.e(x.q)}</h2>` + (fb
      ? `<p class="fb ${fb.ok ? 'g' : 'r'}">${fb.ok ? 'Correct! +20 points' : 'Answer: ' + this.e(x.ans) + ' (−1 point)'}</p>`
      : `<form data-form="gtype" class="row"><input name="val" autocomplete="off" autofocus placeholder="Type your answer" style="flex:1"><button class="btn" style="margin:0">Check</button></form>`);
  },
  memory(p) {
    return `<p class="muted">Flip two cards. A match gives +20, a miss takes away 1.</p><div class="mem">${p.m.cards.map(c => `<div class="mc ${c.state}" data-act="flip" data-k="${c.k}"><div class="mi"><span class="f">❓</span><span class="b">${c.e}</span></div></div>`).join('')}</div>`;
  },
  search(p) {
    const w = p.w;
    return `<p class="muted">Tap the first letter, then the last letter of a word. Words run across, down or diagonally.</p><div class="wsw"><div class="wsg">${w.g.map((row, r) => row.map((ch, c) => `<button class="wc" data-act="cell" data-r="${r}" data-c="${c}">${ch}</button>`).join('')).join('')}</div>
      <ul class="wl">${w.words.map(x => `<li id="w-${x}" class="${w.found.includes(x) ? 'on' : ''}">${x}</li>`).join('')}</ul></div>`;
  },
  result(p, t) {
    return `${SPES.View.back('tab', 'Rooms', 'games')}<div class="stage center"><h1 style="font-size:3.5rem">${p.pts >= 100 ? '🏆' : '⭐'}</h1><h2>${t} complete!</h2><div class="score">${p.pts} pts</div>
      <p>${p.correct} correct. ${p.first ? 'Your points were added as you played.' : 'This was a replay, so no extra points were added.'}</p><button class="btn" data-act="tab" data-t="games">Back to rooms</button></div>`;
  }
};

// v5 overrides: progress is kept between visits, wrong answers never reveal the correct one.
Object.assign(SPES.GameView, {
  lobby(G, u) {
    const done = G.completed(u.id);
    return `<div class="ghead"><div><h1>Learning games</h1><p class="muted">+20 for every correct answer, −1 for every wrong one. Your points update instantly and are never lost.</p></div>${this.mute()}<div class="pill"><span>Total points</span><b id="tp">${G.total(u.id)}</b></div></div>
      ${SPES.Office3D ? SPES.Office3D.renderLobbySection(u) : ''}
      <h2 style="margin:1.3rem 0 .45rem;font-size:1.05rem">20 Interactive Quiz &amp; Word Rooms</h2>
      <div class="bar"><i style="width:${done * 5}%"></i></div>
      <p class="muted">${done} of 20 rooms complete ${G.hasCertificate(u.id) ? '· <button class="link" data-act="cert">View certificate</button>' : ''}</p>
      <div class="tiles">${G.TITLES.map((t, i) => {
        const r = G.room(u.id, i), open = G.isOpen(i);
        const sub = r.done ? 'Completed · replay' : r.got.length ? `${r.got.length} / 10 · continue` : open ? (this.LAB[i] || 'Quiz') : 'Coming soon';
        return `<button class="gt ${r.done ? 'done' : ''} ${open ? '' : 'soon'}" ${open ? `data-act="open" data-room="${i}"` : 'disabled'}><span class="gi">${this.glassIcon(i)}</span><b>${t}</b><small>Room ${i + 1}</small><em>${sub}</em></button>`;
      }).join('')}</div>`;
  },
  play(p, G, u) {
    const x = (G.QUESTIONS[p.room] || [])[p.order[p.n]];
    let body;
    if (p.kind === 'memory') body = this.memory(p);
    else if (p.kind === 'search') body = this.search(p);
    else body = `<div class="prog"><i style="width:${(p.base + p.n) * 10}%"></i></div><p class="muted">Question ${p.base + p.n + 1} of 10${p.replay ? ' · replay, no points' : ''}</p>` + (p.kind === 'type' ? this.type(x, p.fb) : this.mc(x, p.fb))
      + (p.fb ? `<button class="btn ${p.fb.ok ? '' : 'alt'}" data-act="${p.fb.ok ? 'next' : 'retry'}">${p.fb.ok ? (p.n + 1 >= p.order.length ? 'Finish room' : 'Next') : 'Try again'}</button>` : '');
    return `${SPES.View.back('quit', 'Rooms')}<div class="hud"><div><small>Room ${p.room + 1}</small><b>${G.TITLES[p.room]}</b></div>${this.mute()}
      <div class="pill"><span>This visit</span><b id="rp">${p.pts}</b></div><div class="pill"><span>Total</span><b id="tp">${G.total(u.id)}</b></div></div><div class="stage">${body}</div>`;
  },
  mc(x, fb) {
    return `${x.prompt ? `<p class="muted">${x.prompt}</p>` : ''}<h2 class="qtxt" ${x.ink ? `style="color:${x.ink};font-size:3rem;text-align:center"` : ''}>${this.e(x.q)}</h2>
      <div class="opts">${x.o.map((o, k) => `<button class="opt3 ${fb && k === fb.pick ? (fb.ok ? 'right' : 'wrong') : ''}" ${fb ? 'disabled' : ''} data-act="answer" data-i="${k}">${this.e(o)}</button>`).join('')}</div>
      ${fb ? `<p class="fb ${fb.ok ? 'g' : 'r'}">${fb.ok ? '+20 points!' : 'Not quite · −1 point'}</p>` : ''}`;
  },
  type(x, fb) {
    return `<p class="muted">${x.prompt}</p><h2 class="qtxt big">${this.e(x.q)}</h2>` + (fb
      ? `<p class="fb ${fb.ok ? 'g' : 'r'}">${fb.ok ? 'Correct! +20 points' : 'Not quite · −1 point'}</p>`
      : `<form data-form="gtype" class="row"><input name="val" autocomplete="off" autofocus placeholder="Type your answer" style="flex:1"><button class="btn" style="margin:0">Check</button></form>`);
  },
  result(p, t) {
    const ic = p.replay
      ? '<svg class="gi-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.5 15a9 9 0 102.1-9.4L1 10"/></svg>'
      : '<svg class="gi-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0zM7 6H4v1a3 3 0 003 3M17 6h3v1a3 3 0 01-3 3"/></svg>';
    return `${SPES.View.back('tab', 'Rooms', 'games')}<div class="stage center"><div class="g-res-ic">${ic}</div><h2>${t} complete!</h2><div class="score">${p.pts >= 0 ? '+' : ''}${p.pts} pts</div>
      <p>${p.replay ? 'This was a replay, so no extra points were added.' : 'Points from this visit were added to your total as you played.'}</p><button class="btn" data-act="tab" data-t="games">Back to rooms</button></div>`;
  }
});
