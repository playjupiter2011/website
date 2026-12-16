// The creator-challenge page: fills the numbers and dates in from js/challenge-config.js, runs the countdown, marks the
// step that is live today, draws the board of the five, and gives the page the same camera look as the main site.
(() => {
  const C = Object.assign({ draft: false, prize: 1000, minSales: 0, perSaleUnder: 0, commission: 0, second: 0, secondMin: 0, third: 0, thirdMin: 0, payBy: 'PayPal', payDays: 21, minAge: 0,
    hashtag: '#JupiterIncident2011', handle: '', packUrl: '', finalists: [] }, window.CHALLENGE || {});
  const S = window.SITE || {};
  // challenge.html?demo (only while the page is a draft): made-up finalists in the middle of the sales period, to see the board move
  if (C.draft && /[?&]demo\b/.test(location.search)) {
    const day = 864e5, iso = (ms) => new Date(Date.now() + ms).toISOString();
    Object.assign(C, { entryDeadline: iso(-4 * day), pickDay: iso(-3 * day), salesFrom: iso(-2 * day), salesTo: iso(9 * day + 5 * 36e5),
      finalists: [{ name: '@EXAMPLE_ONE', sales: 212 }, { name: '@EXAMPLE_TWO', sales: 147 }, { name: '@EXAMPLE_THREE', sales: 96 }, { name: '@EXAMPLE_FOUR', sales: 58 }, { name: '@EXAMPLE_FIVE', sales: 31 }] });
  }
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- the words that come from the settings ---------- */
  const TZ = 'America/New_York';                      // every date of the challenge is given in Eastern time
  const money = (n) => '$' + Number(n).toLocaleString('en-US');
  const T = { enter: new Date(C.entryDeadline), pick: new Date(C.pickDay), from: new Date(C.salesFrom), to: new Date(C.salesTo) };
  const ok = (d) => d instanceof Date && !isNaN(d);
  const fmt = (d, o) => (ok(d) ? d.toLocaleDateString('en-US', Object.assign({ timeZone: TZ }, o)) : '');
  const short = (d) => fmt(d, { month: 'short', day: 'numeric' }).toUpperCase();
  const long = (d) => fmt(d, { month: 'long', day: 'numeric' });
  const clock = (d) => (ok(d) ? d.toLocaleTimeString('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' }).toLowerCase() : '');
  const capped = Number(C.minSales) > 0 && Number(C.perSaleUnder) > 0;      // the full prize needs a number of sales
  const V = {
    prize: money(C.prize),
    prizeLead: capped ? 'WIN UP TO' : 'WIN',
    whenEnter: ok(T.enter) ? 'BY ' + fmt(T.enter, { weekday: 'short', month: 'short', day: 'numeric' }).toUpperCase() : '',
    whenPick: short(T.pick),
    whenSell: ok(T.from) && ok(T.to) ? short(T.from) + ' – ' + short(T.to) : '',
    entryBy: ok(T.enter) ? fmt(T.enter, { weekday: 'long', month: 'long', day: 'numeric' }) + ', ' + clock(T.enter) + ' Eastern' : '',
    pickLong: long(T.pick),
    resultsLong: long(new Date(C.resultsBy)),
    salesLong: ok(T.from) && ok(T.to) ? long(T.from) + ' and ' + long(T.to) : '',
    minSales: capped ? String(C.minSales) : '', perSaleUnder: capped ? money(C.perSaleUnder) : '', commission: Number(C.commission) > 0 ? money(C.commission) : '',
    second: Number(C.second) > 0 ? money(C.second) : '', secondMin: String(C.secondMin || ''), third: Number(C.third) > 0 ? money(C.third) : '', thirdMin: String(C.thirdMin || ''),
    payBy: C.payBy, payDays: String(C.payDays), minAge: String(C.minAge), hashtag: C.hashtag, handle: C.handle
  };
  $$('[data-c]').forEach((e) => {
    const v = V[e.dataset.c]; if (v === undefined || v === '') return;
    e.textContent = v; if (e.dataset.text !== undefined) e.dataset.text = v;       // data-text feeds the glitch copy of a big word
  });
  const has = { minSales: capped, commission: Number(C.commission) > 0, handle: !!C.handle, second: Number(C.second) > 0, third: Number(C.third) > 0, minAge: Number(C.minAge) > 0, resultsBy: ok(new Date(C.resultsBy)) };
  $$('[data-if]').forEach((e) => { if (!has[e.dataset.if]) e.hidden = true; });
  $('#tags').textContent = [C.hashtag, '#contest', C.handle].filter(Boolean).join(' ');
  $$('[data-pack]').forEach((a) => { if (C.packUrl) a.href = C.packUrl; else { a.removeAttribute('target'); a.href = '#pack'; } });
  if (S.contact) $$('[data-contact]').forEach((a) => { a.href = S.contact.includes('@') && !S.contact.startsWith('mailto:') ? 'mailto:' + S.contact : S.contact; a.hidden = false; });
  if (C.draft) $('#draft-bar').hidden = false;

  /* ---------- the board of the five ---------- */
  const five = (C.finalists || []).slice(0, 5).map((f) => ({ name: String(f.name || ''), url: String(f.url || ''), sales: Math.max(0, Number(f.sales) || 0) }))
    .filter((f) => f.name).sort((a, b) => b.sales - a.sales);
  const most = Math.max(1, ...five.map((f) => f.sales));
  const fills = [];
  for (let i = 0; i < 5; i++) {
    const f = five[i], li = document.createElement('li');
    li.className = 'slot' + (f ? '' : ' empty') + (f && i === 0 && f.sales > 0 ? ' lead' : '');
    const n = document.createElement('span'); n.className = 'slot-n'; n.textContent = String(i + 1).padStart(2, '0');
    const name = document.createElement('span'); name.className = 'slot-name';
    if (f && /^https?:\/\//.test(f.url)) { const a = document.createElement('a'); a.href = f.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = f.name; name.appendChild(a); }
    else name.textContent = f ? f.name : 'NO SIGNAL';
    const bar = document.createElement('span'); bar.className = 'slot-bar'; const fill = document.createElement('i'); bar.appendChild(fill);
    const sales = document.createElement('span'); sales.className = 'slot-sales'; sales.textContent = f ? f.sales + (f.sales === 1 ? ' SALE' : ' SALES') : 'OPEN';
    li.append(n, name, bar, sales); $('#slots').appendChild(li);
    if (f) fills.push([fill, 100 * f.sales / most]);
  }
  const boardNote = (p) => {
    $('#board-note').textContent =
      p === 'enter' ? 'Five slots. Entries are open' + (ok(T.enter) ? ' until ' + long(T.enter) : '') + '.'
      : p === 'pick' ? (five.length ? 'The five are in. Selling starts ' + long(T.from) + '.' : 'Entries are closed. The five are being picked.')
      : p === 'sell' ? 'Copies sold through each finalist\'s own link and code. Updated about once a week.'
      : (five.length && five[0].sales > 0 ? five[0].name + ' sold the most copies.' : 'The challenge is over.');
  };

  /* ---------- which step is live, and the countdown to the next one ---------- */
  const ORDER = ['enter', 'pick', 'sell', 'win'];
  const NEXT = { enter: ['ENTRIES CLOSE IN', T.enter, 'ENTRIES OPEN'], pick: ['SELLING STARTS IN', T.from, 'PICKING THE FIVE'], sell: ['SALES CLOSE IN', T.to, 'THE FIVE ARE SELLING'], win: ['', null, 'CHALLENGE COMPLETE'] };
  const phaseAt = (now) => (!ok(T.enter) || now < T.enter ? 'enter' : !ok(T.from) || now < T.from ? 'pick' : !ok(T.to) || now < T.to ? 'sell' : 'win');
  let phase = '';
  const setPhase = (p) => {
    if (p === phase) return; phase = p;
    const j = ORDER.indexOf(p);
    $$('.step').forEach((s) => { const i = ORDER.indexOf(s.dataset.phase); s.classList.toggle('live', i === j); s.classList.toggle('done', i < j); });
    $('#osd-phase').textContent = NEXT[p][2];
    $('#count-label').textContent = NEXT[p][0];
    $('#count').hidden = !ok(NEXT[p][1]);
    boardNote(p);
  };
  const two = (n) => String(n).padStart(2, '0');
  const tick = () => {
    const now = new Date(); setPhase(phaseAt(now));
    $('#osd-clock').textContent = now.getFullYear() + '-' + two(now.getMonth() + 1) + '-' + two(now.getDate()) + ' ' + two(now.getHours()) + ':' + two(now.getMinutes()) + ':' + two(now.getSeconds());
    const to = NEXT[phase][1]; if (!ok(to)) return;
    let s = Math.max(0, Math.floor((to - now) / 1000));
    const d = Math.floor(s / 86400); s %= 86400; const h = Math.floor(s / 3600); s %= 3600;
    $('#cd-d').textContent = d; $('#cd-h').textContent = two(h); $('#cd-m').textContent = two(Math.floor(s / 60)); $('#cd-s').textContent = two(s % 60);
  };
  tick(); setInterval(tick, 1000);

  /* ---------- copy the tags ---------- */
  $('#copy').addEventListener('click', async () => {
    const b = $('#copy'), t = $('#tags').textContent;
    try { await navigator.clipboard.writeText(t); }
    catch (e) { const r = document.createRange(); r.selectNodeContents($('#tags')); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); try { document.execCommand('copy'); } catch (e2) { /* the tags stay selected: the visitor copies them by hand */ } }
    b.textContent = 'COPIED'; b.classList.add('ok'); setTimeout(() => { b.textContent = 'COPY'; b.classList.remove('ok'); }, 1600);
  });

  /* ---------- the headline types itself and tears now and then ---------- */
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

  /* ---------- the loop behind the headline: only while it is in view, and not for visitors who asked for less motion ---------- */
  const loop = $('#loop');
  if (loop) {
    if (calm) { loop.removeAttribute('autoplay'); loop.pause(); }
    else {
      let seen = true;
      const go = () => { if (seen && loop.paused && !document.hidden) { const p = loop.play(); if (p && p.catch) p.catch(() => {}); } };
      new IntersectionObserver((es) => es.forEach((e) => { seen = e.isIntersecting; if (seen) go(); else loop.pause(); }), { threshold: 0.05 }).observe(loop);
      // a browser that held the loop back (a page opened in the background, a phone saving power) gets another try
      document.addEventListener('visibilitychange', go);
      addEventListener('pointerdown', go, { once: true, passive: true });
    }
  }

  /* ---------- film grain ---------- */
  const cv = $('#grain'), cx = cv.getContext('2d'), noise = [];
  for (let f = 0; f < 6; f++) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const x = c.getContext('2d'), id = x.createImageData(256, 256);
    for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
    x.putImageData(id, 0, 0); noise.push(c);
  }
  const sizeGrain = () => { cv.width = Math.ceil(innerWidth / 2); cv.height = Math.ceil(innerHeight / 2); };
  sizeGrain(); addEventListener('resize', sizeGrain);
  let gf = 0;
  const drawGrain = () => { cx.fillStyle = cx.createPattern(noise[gf++ % noise.length], 'repeat'); cx.fillRect(0, 0, cv.width, cv.height); };
  drawGrain(); if (!calm) setInterval(drawGrain, 70);

  /* ---------- reveal on scroll; the board's bars fill when it comes into view ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
    if (e.target.id === 'slots') setTimeout(() => fills.forEach(([el, w]) => (el.style.width = w + '%')), 350);
  }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach((e) => io.observe(e));

  /* ---------- the menu tucks away on the way down and comes back on the way up ---------- */
  let lastY = scrollY;
  addEventListener('scroll', () => { const y = scrollY; $('#nav').classList.toggle('tuck', y > lastY && y > 240); lastY = y; }, { passive: true });
})();
