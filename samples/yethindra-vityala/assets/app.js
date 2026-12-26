(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // menu: compact card under the header, tap outside to close
  const btn = $('#menuBtn'), nav = $('#nav');
  const setMenu = open => { nav.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', open); };
  btn.addEventListener('click', ev => { ev.stopPropagation(); setMenu(!nav.classList.contains('is-open')); });
  document.addEventListener('click', ev => { if (!nav.contains(ev.target)) setMenu(false); });
  nav.addEventListener('click', ev => { if (ev.target.tagName === 'A') setMenu(false); });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape') setMenu(false); });

  // header shadow
  const top = $('.top');
  const onScroll = () => top.classList.toggle('is-stuck', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // reveals
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still || !('IntersectionObserver' in window)) $$('.reveal').forEach(el => el.classList.add('is-in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('is-in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach(el => io.observe(el));
  }

  // papers: search + field + show all
  const list = $('#pubList'), pubs = $$('.pub', list), search = $('#pubSearch'), count = $('#pubCount'), empty = $('#pubEmpty'), more = $('#pubMore');
  let topic = '', all = false;
  const apply = () => {
    const q = search.value.trim().toLowerCase();
    const filtering = q || topic;
    let n = 0;
    pubs.forEach(p => {
      const ok = (!topic || p.dataset.topic === topic) && (!q || p.textContent.toLowerCase().includes(q));
      if (ok) n++;
      p.hidden = !ok || (!filtering && !all && p.hasAttribute('data-more'));
    });
    count.textContent = n + (n === 1 ? ' paper' : ' papers');
    empty.hidden = n > 0;
    more.hidden = filtering || all;
  };
  search.addEventListener('input', apply);
  $('#pubChips').addEventListener('click', ev => {
    const c = ev.target.closest('.chip'); if (!c) return;
    topic = c.dataset.topic;
    $$('.chip').forEach(x => { const on = x === c; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
    apply();
  });
  more.addEventListener('click', () => { all = true; apply(); });
  apply();

  // awards lightbox
  const box = $('#lightbox'), boxImg = $('#lightboxImg'), boxCap = $('#lightboxCap');
  $$('.award').forEach(a => a.addEventListener('click', () => {
    boxImg.src = a.dataset.photo; boxImg.alt = a.dataset.caption; boxCap.textContent = a.dataset.caption;
    box.showModal ? box.showModal() : box.setAttribute('open', '');
  }));
  const closeBox = () => box.close ? box.close() : box.removeAttribute('open');
  $('#lightboxClose').addEventListener('click', closeBox);
  box.addEventListener('click', ev => { if (ev.target === box) closeBox(); });

  // preview: actions that are connected at launch show a short note instead of acting
  const showNote = (note, btn) => {
    if (!note) return;
    note.hidden = false; note.classList.remove('is-shown'); void note.offsetWidth; note.classList.add('is-shown');
    if (btn) btn.setAttribute('aria-expanded', 'true');
    if (note.classList.contains('launch-pop')) {
      clearTimeout(note._t);
      note._t = setTimeout(() => { note.hidden = true; if (btn) btn.setAttribute('aria-expanded', 'false'); }, 4200);
    }
  };
  $$('[data-launch]').forEach(b => b.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); showNote(document.getElementById(b.dataset.launch), b); }));
  const form = $('#enquiry');
  form.addEventListener('submit', ev => { ev.preventDefault(); showNote($('#formNote')); });

  // the fixed preview strip pushes the page down by its own height (it can wrap on a phone)
  const strip = $('#previewStrip');
  const fit = () => document.documentElement.style.setProperty('--strip-h', strip.offsetHeight + 'px');
  fit(); addEventListener('resize', fit);
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(strip);
})();

// ---- motion ----
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // headings: each word rises out of a mask
  $$('[data-split]').forEach(el => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', words.join(' '));
    el.textContent = '';
    words.forEach((w, i) => {
      const o = document.createElement('span'), s = document.createElement('span');
      o.className = 'w'; o.setAttribute('aria-hidden', 'true'); s.style.setProperty('--i', i); s.textContent = w;
      o.append(s); el.append(o, ' ');
    });
  });
  requestAnimationFrame(() => requestAnimationFrame(() => $('.hero').classList.add('is-in')));

  // cards in a row arrive one after another
  ['.awards', '.records', '.press', '.ventures', '.outreach', '.speak-photos', '.books'].forEach(sel => {
    const p = $(sel); if (!p) return;
    $$('.reveal', p).forEach((el, i) => { el.style.transitionDelay = (i % 4) * 90 + 'ms'; });
  });

  // numbers count up when they come into view
  const count = el => {
    const txt = el.textContent, m = txt.match(/[\d,]+/); if (!m) return;
    const target = +m[0].replace(/,/g, ''), tail = txt.slice(m.index + m[0].length), t0 = performance.now(), dur = 1600;
    const step = now => {
      const k = Math.min(1, (now - t0) / dur), v = Math.round(target * (1 - Math.pow(1 - k, 3)));
      el.textContent = v.toLocaleString('en-US') + tail;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (!still && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { count(x.target); io.unobserve(x.target); } }), { threshold: .6 });
    $$('[data-count]').forEach(el => io.observe(el));
  }

  // reading bar, photo drift, current section in the menu
  const bar = $('#progress'), par = $$('[data-parallax]'), links = $$('.nav a'), secs = links.map(a => $(a.getAttribute('href')));
  let tick = false;
  const frame = () => {
    tick = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? scrollY / max : 0) + ')';
    if (!still) par.forEach(el => {
      const r = (el.tagName === 'IMG' ? el.parentElement : el).getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      const v = (r.top + r.height / 2 - innerHeight / 2) * +el.dataset.parallax;
      el.style.translate = '0 ' + Math.max(-36, Math.min(36, v)).toFixed(1) + 'px';
    });
    let cur = -1;
    secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .4) cur = i; });
    links.forEach((a, i) => a.classList.toggle('is-current', i === cur));
  };
  const onScroll = () => { if (!tick) { tick = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); frame();

  // soft light follows the pointer on the dark blocks
  $$('.now, .sec-dark, .record-lead').forEach(el => el.addEventListener('pointermove', ev => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', ev.clientX - r.left + 'px'); el.style.setProperty('--my', ev.clientY - r.top + 'px');
  }));

  // featured-in strip: pause button
  const mq = $('.marquee'), pb = $('#marqueePause');
  pb.addEventListener('click', () => { const p = mq.classList.toggle('is-paused'); pb.textContent = p ? 'Play' : 'Pause'; pb.setAttribute('aria-pressed', p); });
  if (still) pb.hidden = true;

  // paper list re-enters when the filter changes
  const list = $('#pubList'), flash = () => { list.classList.remove('flash'); void list.offsetWidth; list.classList.add('flash'); };
  $('#pubSearch').addEventListener('input', flash); $('#pubChips').addEventListener('click', flash); $('#pubMore').addEventListener('click', flash);
})();
