(() => {
  const C = window.SITE || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- settings from config.js ---------- */
  const live = !!C.stripeLink;
  // a creator's link (playjupiter2011.com/?ref=NAME): remembered for 30 days, handed to Stripe as client_reference_id,
  // so each payment in the Stripe dashboard shows which creator sent the buyer. Letters, digits, - and _ only.
  let ref = (new URLSearchParams(location.search).get('ref') || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
  try { if (ref) localStorage.setItem('ref', JSON.stringify([ref, Date.now()])); else { const s = JSON.parse(localStorage.getItem('ref') || 'null'); if (s && Date.now() - s[1] < 30 * 864e5) ref = s[0]; } } catch (e) {}
  // the challenge's finalists and their referral codes (js/challenge-config.js): a code is the finalist's `code`, or their name
  // without the @. However a visitor spells it, Stripe gets the one spelling, so a creator's sales are counted under one name.
  const codes = new Map();
  for (const f of (window.CHALLENGE || {}).finalists || []) {
    const code = String(f.code || f.name || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
    if (code) codes.set(code.toLowerCase(), { code, name: String(f.name || code) });
  }
  if (codes.has(ref.toLowerCase())) ref = codes.get(ref.toLowerCase()).code;
  const launch = C.launch ? new Date(C.launch) : null;
  const launched = launch && !isNaN(launch) ? Date.now() >= launch.getTime() : false;
  $$('[data-price]').forEach((e) => (e.textContent = C.price || '$5'));
  $$('[data-buy]').forEach((a) => {
    if (live) { a.href = C.stripeLink + (ref ? (C.stripeLink.includes('?') ? '&' : '?') + 'client_reference_id=' + ref : ''); a.rel = 'noopener'; }
    else if (a.classList.contains('btn')) { a.classList.add('soon'); a.addEventListener('click', (e) => e.preventDefault()); }
  });
  // the CREATOR CODE box: there only while there are codes to take. A code typed here does what a creator's link does.
  const box = $('#code');
  if (box && live && codes.size) {
    const input = $('#code-in'), note = $('#code-note');
    const say = (text, bad) => { note.textContent = text; note.classList.toggle('bad', !!bad); };
    const applied = (c) => say('CODE APPLIED · THIS SALE COUNTS FOR ' + c.name.toUpperCase());
    box.hidden = false;
    if (codes.has(ref.toLowerCase())) { input.value = ref; applied(codes.get(ref.toLowerCase())); }
    box.addEventListener('submit', (e) => {
      e.preventDefault();
      const typed = input.value.replace(/[^A-Za-z0-9_-]/g, ''), c = codes.get(typed.toLowerCase());      // typed with the @ or a dot: still theirs
      if (!typed) return say('');
      if (!c) return say('NO CREATOR HAS THAT CODE · CHECK THE SPELLING', true);
      ref = c.code; input.value = c.code;
      try { localStorage.setItem('ref', JSON.stringify([ref, Date.now()])); } catch (err) { /* private browsing: the code still holds for this visit */ }
      $$('[data-buy]').forEach((a) => { a.href = C.stripeLink + (C.stripeLink.includes('?') ? '&' : '?') + 'client_reference_id=' + ref; });
      applied(c);
    });
  }
  const soonText = launch && !isNaN(launch) ? 'COMING ' + launch.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }).toUpperCase() : 'COMING SOON';
  // a payment link before the launch date is a pre-order
  const pre = live && launch && !isNaN(launch) && !launched;
  $$('[data-buy-label]').forEach((e) => (e.textContent = live ? (pre ? 'PRE-ORDER — ' : 'BUY NOW — ') + (C.price || '$5') : soonText));
  if (pre) $$('[data-buy-note]').forEach((e) => (e.textContent = 'Secure checkout by Stripe. Pre-orders get the download link by email on launch day.'));
  // buyers are emailed their download link as well (config.js, emailDelivery): the site then says so, and shows a visitor
  // on a phone the three steps (buy now, the download comes by email, play on the PC)
  if (live && !pre && C.emailDelivery) {
    $$('[data-phone-how], [data-email-line]').forEach((e) => (e.hidden = false));
    $$('[data-buy-note]').forEach((e) => (e.textContent = 'Secure checkout by Stripe. Your download link is shown right after you pay, and emailed to you.'));
  }
  if (!live) $$('.btn-arrow').forEach((e) => (e.innerHTML = '&#9679;'));
  if (launch && !isNaN(launch) && !launched) {
    $$('[data-launch-line]').forEach((e) => (e.textContent = 'LAUNCHES ' + launch.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }).toUpperCase() + ' · WINDOWS · FOUND FOOTAGE'));
    const cd = $('#countdown'); cd.hidden = false;
    const tick = () => {
      let s = Math.max(0, Math.floor((launch - Date.now()) / 1000));
      const d = Math.floor(s / 86400); s %= 86400;
      const h = Math.floor(s / 3600); s %= 3600;
      $('#cd-d').textContent = d; $('#cd-h').textContent = String(h).padStart(2, '0');
      $('#cd-m').textContent = String(Math.floor(s / 60)).padStart(2, '0'); $('#cd-s').textContent = String(s % 60).padStart(2, '0');
    };
    tick(); setInterval(tick, 1000);
  }
  if (C.trailer) {
    const v = document.createElement('video');
    v.src = C.trailer; v.controls = true; v.playsInline = true; v.preload = 'metadata'; v.poster = 'img/hero.jpg';
    $('#player').replaceChildren(v);
  }
  // the creator challenge (js/challenge-config.js): its button is there while entries are open, with the prize and the last day
  const K = window.CHALLENGE, closes = K && K.entryDeadline ? new Date(K.entryDeadline) : null;
  if (K && !K.draft && closes && Date.now() < closes.getTime()) {
    $$('[data-contest-label]').forEach((e) => (e.textContent = 'WIN $' + Number(K.prize).toLocaleString('en-US') + ' CONTEST'));
    $$('[data-contest-by]').forEach((e) => (e.textContent = 'ENTER BY ' + closes.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'America/New_York' }).toUpperCase()));
    $$('[data-contest]').forEach((e) => (e.hidden = false));
  }
  if (C.tiktok) $$('[data-tiktok]').forEach((a) => { a.href = C.tiktok; a.hidden = false; a.target = '_blank'; a.rel = 'noopener'; });
  if (C.contact) {
    const href = C.contact.includes('@') && !C.contact.startsWith('mailto:') ? 'mailto:' + C.contact : C.contact;
    $$('[data-contact]').forEach((a) => { a.href = href; a.hidden = false; });
    $$('[data-contact-line]').forEach((p) => { p.innerHTML = 'Write to <a href="' + href + '" style="text-decoration:underline">' + C.contact.replace(/^mailto:/, '') + '</a> and we\'ll sort it out or refund you.'; });
  }

  /* ---------- boot sequence (once per visit) ---------- */
  const boot = $('#boot');
  const lines = [
    'ODYSSEY 9 // FLIGHT RECORDER ARCHIVE',
    'RECOVERING FILE J-11 ...',
    '  FEED 01  EVA-1 HELMET CAM ....... OK',
    '  FEED 02  BODYCAM 02 ............. OK',
    '  FEED 03  BODYCAM 03 ............. CORRUPT',
    '  FEED 04  BODYCAM 01 ............. OK',
    '  FEED 05  BODYCAM 04 ............. OK',
    'CREW STATUS: 1 OF 5',
    'PLAYBACK AUTHORISED.'
  ];
  const endBoot = () => { boot.classList.add('gone'); setTimeout(() => boot.remove(), 700); startHero(); };
  if (calm || sessionStorage.getItem('j11-boot')) { boot.remove(); startHero(); }
  else {
    sessionStorage.setItem('j11-boot', '1');
    const pre = $('#boot-text'); let i = 0;
    const step = () => {
      if (!boot.isConnected || boot.classList.contains('gone')) return;
      if (i >= lines.length) { setTimeout(endBoot, 420); return; }
      pre.innerHTML = lines.slice(0, ++i).join('\n') + ' <span class="cur"></span>';
      setTimeout(step, i < 2 ? 260 : 120);
    };
    step();
    boot.addEventListener('click', endBoot, { once: true });
    addEventListener('keydown', () => boot.isConnected && endBoot(), { once: true });
  }

  /* ---------- the title types itself and tears now and then ---------- */
  function startHero() {
    const k = $('.type');
    if (k && !calm) {
      const full = k.dataset.type; let n = 0; k.textContent = '';
      const t = setInterval(() => { k.textContent = full.slice(0, ++n); if (n >= full.length) clearInterval(t); }, 45);
    }
    if (!calm) {
      const tear = () => {
        const g = $$('.glitch'); const el = g[Math.floor(Math.random() * g.length)];
        el.classList.add('tear'); setTimeout(() => el.classList.remove('tear'), 90 + Math.random() * 120);
        setTimeout(tear, 1800 + Math.random() * 3200);
      };
      setTimeout(tear, 1200);
    }
  }

  /* ---------- film grain ---------- */
  const cv = $('#grain'), cx = cv.getContext('2d');
  const noise = [];
  const makeNoise = () => {
    const w = 256, h = 256;
    for (let f = 0; f < 6; f++) {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const x = c.getContext('2d'), id = x.createImageData(w, h);
      for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
      x.putImageData(id, 0, 0); noise.push(c);
    }
  };
  makeNoise();
  const sizeGrain = () => { cv.width = Math.ceil(innerWidth / 2); cv.height = Math.ceil(innerHeight / 2); };
  sizeGrain(); addEventListener('resize', sizeGrain);
  let gf = 0;
  const drawGrain = () => {
    const p = cx.createPattern(noise[gf++ % noise.length], 'repeat');
    cx.fillStyle = p; cx.fillRect(0, 0, cv.width, cv.height);
  };
  drawGrain();
  if (!calm) setInterval(drawGrain, 70);
  // the same noise is the static between camera feeds
  $('#mon-static').style.backgroundImage = 'url(' + noise[0].toDataURL() + ')';

  /* ---------- the statement lights up word by word ---------- */
  const bl = $('.reveal-words');
  if (bl) bl.innerHTML = bl.textContent.split(' ').map((w) => '<span class="w">' + w + '</span>').join(' ');
  const words = $$('.big-line .w');

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach((e) => io.observe(e));

  /* ---------- room label follows the section on screen ---------- */
  const room = $('#osd-room');
  const ro = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) room.textContent = e.target.dataset.room; }), { rootMargin: '-45% 0px -45% 0px' });
  $$('[data-room]').forEach((s) => ro.observe(s));

  /* ---------- the files: the feed changes as you scroll ---------- */
  const files = $('#files');
  const feeds = $$('.mon-img'), texts = $$('.ft'), tabs = $$('.mon-feeds span');
  const CAMS = [['EVA-1 HELMET CAM', '23:29 UTC'], ['BODYCAM 02', '23:44 UTC'], ['BODYCAM 03', '23:58 UTC'], ['BODYCAM 01', '00:19 UTC'], ['BODYCAM 04', '00:31 UTC']];
  texts.forEach((t, i) => t.style.setProperty('--shot', 'url("' + feeds[i].src + '")'));
  let feed = 0;
  const setFeed = (n) => {
    if (n === feed) return; feed = n;
    const st = $('#mon-static'); st.classList.remove('hit'); void st.offsetWidth; st.classList.add('hit');
    feeds.forEach((f, i) => f.classList.toggle('on', i === n));
    texts.forEach((f, i) => f.classList.toggle('on', i === n));
    tabs.forEach((f, i) => f.classList.toggle('on', i === n));
    $('#mon-cam').textContent = CAMS[n][0]; $('#mon-time').textContent = CAMS[n][1];
  };
  tabs.forEach((t, i) => t.addEventListener('click', () => {
    const r = files.getBoundingClientRect(), span = files.offsetHeight - innerHeight;
    scrollTo({ top: scrollY + r.top + span * (i + 0.5) / 5, behavior: calm ? 'auto' : 'smooth' });
  }));

  /* ---------- everything tied to the scroll position ---------- */
  const tapeBar = $('#tape-bar'), tapeCount = $('#tape-count'), clock = $('#osd-clock'), nav = $('.nav');
  const par = $$('[data-parallax]'), strip = $('#ho-strip'), holdout = $('#holdout');
  const wide = () => innerWidth > 900;
  let lastY = scrollY, ticking = false;
  const T0 = Date.UTC(2011, 6, 14, 23, 29, 0); // 23:29 to 00:41 over the page: the hour of the incident
  const frame = () => {
    ticking = false;
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? clamp(y / max, 0, 1) : 0;
    tapeBar.style.width = (p * 100).toFixed(2) + '%';
    const secs = Math.floor(p * 72 * 60);
    tapeCount.textContent = [Math.floor(secs / 3600), Math.floor(secs / 60) % 60, secs % 60].map((v) => String(v).padStart(2, '0')).join(':');
    const d = new Date(T0 + secs * 1000);
    clock.textContent = d.toISOString().slice(0, 19).replace('T', ' ');
    nav.classList.toggle('tuck', y > lastY && y > 300); lastY = y;
    // the feeds change for everyone (that is content); only the drifting and sliding is left out for reduced motion
    if (wide()) {
      const r = files.getBoundingClientRect(), span = files.offsetHeight - innerHeight;
      const fp = clamp(-r.top / span, 0, 0.9999);
      if (r.top <= 0 && r.bottom >= innerHeight) setFeed(Math.floor(fp * 5));
      else setFeed(r.top > 0 ? 0 : 4);
    }
    if (calm) return;
    par.forEach((e) => { const r = e.parentElement.getBoundingClientRect(); e.style.transform = 'translate3d(0,' + (-r.top * parseFloat(e.dataset.parallax)).toFixed(1) + 'px,0)'; });
    if (wide()) {
      const hr = holdout.getBoundingClientRect();
      const hp = clamp((innerHeight - hr.top) / (innerHeight + hr.height), 0, 1);
      const travel = Math.max(0, strip.scrollWidth - innerWidth);
      strip.style.transform = 'translate3d(' + (-hp * travel * 1.1).toFixed(1) + 'px,0,0)';
    }
    if (words.length) {
      const r = bl.getBoundingClientRect();
      const wp = clamp((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35), 0, 1);
      const lit = Math.round(wp * words.length);
      words.forEach((w, i) => w.classList.toggle('lit', i < lit));
    }
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', frame);
  frame();
})();
