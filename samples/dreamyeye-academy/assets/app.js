/* Motion and forms. Plain script (no modules) so the page also opens straight from a file. */
(function () {
  'use strict';
  var d = document, w = window;
  var SITE = w.SITE || {};
  var reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var phoneMq = w.matchMedia('(max-width: 899px)');

  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function outCubic(t) { return 1 - Math.pow(1 - t, 3); }
  function outBack(t) { var c = 1.3; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function wa(text) { return 'https://wa.me/' + SITE.whatsapp + '?text=' + encodeURIComponent(text); }
  function pageTop(el) { return el.getBoundingClientRect().top + (w.scrollY || w.pageYOffset); }

  var vw = 0, vh = 0, sy = 0, lastScrollAt = 0;
  var scenes = [];

  /* ---------- 1. hero: prints fly out from behind her as you scroll ---------- */
  (function () {
    var el = $('[data-hero]');
    if (!el) return;
    var stage = $('.hero__stage', el), prints = $$('[data-print]', el), archImg = $('.hero__arch img', el);
    var line = $('[data-hero-line]', el), cue = $('[data-hero-cue]', el);
    function parse(s) { if (!s) return null; var a = s.split(',').map(Number); return { x: a[0], y: a[1], r: a[2], w: a[3] }; }
    var specs = prints.map(function (p) { return { d: parse(p.getAttribute('data-d')), m: parse(p.getAttribute('data-m')) }; });
    var top = 0, range = 1, sh = 1, ps = reduce ? 1 : 0, t0 = performance.now(), live = [];

    scenes.push({
      measure: function () {
        var phone = phoneMq.matches;
        top = pageTop(el); sh = stage.offsetHeight; range = Math.max(1, el.offsetHeight - sh);
        live = [];
        prints.forEach(function (p, i) {
          var s = phone ? specs[i].m : specs[i].d;
          p.style.display = s ? '' : 'none';
          if (s) { p.style.width = s.w + 'vw'; live.push({ el: p, s: s }); }
        });
      },
      update: function (now) {
        if (sy > top + range + sh) return;
        var p = reduce ? 1 : clamp((sy - top) / range, 0, 1);
        ps += (p - ps) * 0.12;
        if (Math.abs(p - ps) < 0.0005) ps = p;
        // the first print (the studio) comes out by itself a moment after the page loads
        var intro = reduce ? 0 : clamp((now - t0 - 1100) / 1500, 0, 1);
        var gap = live.length > 6 ? 0.08 : 0.105;
        for (var i = 0; i < live.length; i++) {
          var s = live[i].s;
          var local = clamp((ps - 0.02 - i * gap) / 0.34, 0, 1);
          if (i === 0) local = Math.max(local, intro);
          var e = outBack(local);
          var bob = reduce ? 0 : Math.sin(now / (1700 + i * 190) + i * 1.9) * 5 * Math.min(1, e);
          live[i].el.style.opacity = clamp(local * 18, 0, 1);
          live[i].el.style.transform = 'translate3d(' + (s.x / 100 * vw * e).toFixed(1) + 'px,' + (s.y / 100 * sh * e + bob).toFixed(1) + 'px,0) translate(-50%,-50%) rotate(' +
            (s.r * e + bob * 0.12).toFixed(2) + 'deg) scale(' + lerp(0.42, 1, Math.min(1, e)).toFixed(3) + ')';
        }
        if (archImg) archImg.style.setProperty('--z', (1.14 - 0.14 * ps).toFixed(3));
        if (line) { var o = reduce ? 1 : clamp((ps - 0.26) / 0.2, 0, 1); line.style.opacity = o; line.style.transform = 'translateY(' + ((1 - o) * 14).toFixed(1) + 'px)'; }
        if (cue) cue.style.opacity = 1 - clamp(ps * 9, 0, 1);
      }
    });
  })();

  /* ---------- 3. best work: each photo moves a little inside its frame as it passes ---------- */
  (function () {
    var imgs = $$('[data-drift]');
    if (!imgs.length || reduce) return;
    var items = [];
    scenes.push({
      measure: function () {
        items = imgs.map(function (im) { var box = im.parentNode; return { im: im, top: pageTop(box), h: box.offsetHeight }; });
      },
      update: function () {
        for (var i = 0; i < items.length; i++) {
          var it = items[i];
          if (it.top > sy + vh + 80 || it.top + it.h < sy - 80) continue;
          var off = clamp((it.top + it.h / 2 - (sy + vh / 2)) / vh, -1, 1);
          it.im.style.transform = 'translate3d(0,' + (-off * it.h * 0.065).toFixed(1) + 'px,0)';
        }
      }
    });
  })();

  /* ---------- 6. nails: a stack of prints fans out into a hand ---------- */
  (function () {
    var el = $('[data-fan]');
    if (!el) return;
    var stage = $('[data-fan-stage]', el), all = $$('[data-fan-card]', el);
    var cards = [], top = 0, step = 9, t = reduce ? 1 : 0;
    scenes.push({
      measure: function () {
        cards = all.filter(function (c) { return c.offsetParent !== null; });
        top = pageTop(stage);
        var cs = getComputedStyle(stage), r = parseFloat(cs.getPropertyValue('--fr')) || 62;     // in vw
        var spacing = phoneMq.matches ? 15 : 10.6;                                                 // in vw, between prints
        step = Math.asin(Math.min(0.95, spacing / r)) * 180 / Math.PI;
        cards.forEach(function (c, i) { c.style.zIndex = i + 1; });
      },
      update: function (now) {
        if (sy + vh < top - 300 || sy > top + stage.offsetHeight + 300) return;
        var target = reduce ? 1 : outCubic(clamp((sy + vh * 0.92 - top) / (vh * 0.62), 0, 1));
        t += (target - t) * 0.09;
        var mid = (cards.length - 1) / 2;
        for (var i = 0; i < cards.length; i++) {
          var sway = reduce ? 0 : Math.sin(now / 1500 + i * 0.9) * 0.5 * t;
          var a = (i - mid) * step * t + (1 - t) * (i - mid) * 1.4 + sway;       // a slightly untidy stack before it opens
          cards[i].style.transform = 'rotate(' + a.toFixed(2) + 'deg)';
        }
      }
    });
  })();

  /* ---------- 7. brides: four windows; scroll changes them, and they keep changing slowly when you stop ---------- */
  (function () {
    var el = $('[data-brides]');
    if (!el) return;
    var stage = $('.brides__stage', el);
    var wins = $$('[data-bw]', el).map(function (x) { return { imgs: $$('img', x), cur: 0 }; });
    var total = +el.getAttribute('data-total') || 16;
    var nEl = $('[data-brides-n]', el), qEl = $('[data-brides-quote]', el), pauseBtn = $('[data-brides-pause]', el);
    var quotes = SITE.quotes || [];
    // scrolling through the section shows every bride once; standing still keeps them changing
    var STEPS = Math.max(1, total - wins.length), top = 0, range = 1, h = 1, idle = 0, lastN = 0, z = 2, loaded = false, qi = 0, paused = reduce, qTimer = 0;

    function load() {
      if (loaded) return;
      loaded = true;
      wins.forEach(function (win) { win.imgs.forEach(function (im) { var s = im.getAttribute('data-src'); if (s) { im.src = s; im.removeAttribute('data-src'); } }); });
    }
    function show(win, idx, c) {
      var im = win.imgs[idx];
      if (!im) return;
      win.cur = idx;
      im.style.zIndex = ++z;
      im.classList.add('is-on');
      if (!reduce && im.animate) {
        im.animate([
          { clipPath: c % 2 ? 'inset(0 0 100% 0)' : 'inset(100% 0 0 0)', transform: 'scale(1.18)' },
          { clipPath: 'inset(0 0 0 0)', transform: 'scale(1)' }
        ], { duration: 780, easing: 'cubic-bezier(.2,.75,.2,1)' });
      }
    }
    function apply(N) {
      wins.forEach(function (win, c) {
        var idx = Math.floor((N + (wins.length - 1 - c)) / wins.length) % win.imgs.length;
        if (idx !== win.cur) show(win, idx, c);
      });
      if (nEl) nEl.textContent = two(((N + wins.length - 1) % total) + 1);
      if (qEl && quotes.length) {
        var q = Math.floor(N / 3) % quotes.length;
        if (q !== qi) {
          qi = q;
          qEl.classList.add('is-out');
          clearTimeout(qTimer);
          qTimer = setTimeout(function () { qEl.textContent = quotes[qi]; qEl.classList.remove('is-out'); }, 360);
        }
      }
    }
    if (pauseBtn) {
      if (reduce) pauseBtn.hidden = true;
      pauseBtn.addEventListener('click', function () {
        paused = !paused;
        pauseBtn.setAttribute('aria-pressed', paused ? 'true' : 'false');
        pauseBtn.textContent = paused ? 'Play' : 'Pause';
      });
    }
    scenes.push({
      measure: function () { top = pageTop(el); h = el.offsetHeight; range = Math.max(1, h - stage.offsetHeight); },
      update: function (now, dt) {
        if (sy + vh * 2.5 < top || sy > top + h + vh) return;
        load();
        var p = clamp((sy - top) / range, 0, 1);
        var onStage = sy > top - vh * 0.4 && sy < top + range + vh * 0.4;
        if (onStage && !paused && now - lastScrollAt > 1100) idle += dt / 1900;
        var N = Math.floor(p * STEPS + idle);
        if (N !== lastN) { lastN = N; apply(N); }
      }
    });
  })();

  /* ---------- the one loop that drives the scroll scenes ---------- */
  function measureAll() {
    vw = d.documentElement.clientWidth; vh = w.innerHeight;
    scenes.forEach(function (s) { if (s.measure) s.measure(); });
  }
  var prev = performance.now();
  function frame(now) {
    var dt = Math.min(64, now - prev);
    prev = now;
    sy = w.scrollY || w.pageYOffset || 0;
    for (var i = 0; i < scenes.length; i++) scenes[i].update(now, dt);
    w.requestAnimationFrame(frame);
  }
  w.addEventListener('scroll', function () { lastScrollAt = performance.now(); }, { passive: true });
  var rt = 0;
  w.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(measureAll, 120); });
  w.addEventListener('load', measureAll);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(measureAll);
  measureAll();
  w.requestAnimationFrame(frame);

  /* ---------- things pop in when they come into view ---------- */
  (function () {
    var els = $$('[data-pop]');
    if (reduce || !('IntersectionObserver' in w)) { els.forEach(function (e) { e.classList.add('is-in', 'is-done'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var e = en.target;
        io.unobserve(e);
        e.classList.add('is-in');
        var i = parseFloat(getComputedStyle(e).getPropertyValue('--i')) || 0;
        setTimeout(function () { e.classList.add('is-done'); }, 1250 + i * 85);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -7% 0px' });
    els.forEach(function (e) { io.observe(e); });
  })();

  /* ---------- numbers count up ---------- */
  (function () {
    var els = $$('[data-count]');
    if (reduce || !('IntersectionObserver' in w)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var e = en.target, m = (e.getAttribute('data-count') || '').match(/^(\d+)(.*)$/);
        io.unobserve(e);
        if (!m) return;
        var to = +m[1], suffix = m[2], from = to > 1900 && to < 2100 ? to - 13 : 0, t0 = performance.now();
        (function tick(now) {
          var k = outCubic(clamp((now - t0) / 1600, 0, 1));
          e.textContent = Math.round(lerp(from, to, k)) + suffix;
          if (k < 1) w.requestAnimationFrame(tick);
        })(t0);
      });
    }, { threshold: 0.6 });
    els.forEach(function (e) { io.observe(e); });
  })();

  /* ---------- silent loops: play only while on screen, and each has its own pause button ---------- */
  (function () {
    var vids = $$('video[data-autoplay]');
    function play(v) { v.muted = true; var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
    vids.forEach(function (v) {
      var b = v.parentNode.querySelector('[data-loop-btn]');
      if (reduce) v.userPaused = true;
      function paint() { if (b) { b.setAttribute('aria-pressed', v.userPaused ? 'true' : 'false'); b.setAttribute('aria-label', v.userPaused ? 'Play this video' : 'Pause this video'); } }
      paint();
      if (b) b.addEventListener('click', function (e) {
        e.stopPropagation();
        v.userPaused = !v.userPaused;
        if (v.userPaused) v.pause(); else play(v);
        paint();
      });
    });
    if (!('IntersectionObserver' in w)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting && !v.userPaused) play(v); else v.pause();
      });
    }, { threshold: 0.3 });
    vids.forEach(function (v) { io.observe(v); });
  })();

  /* ---------- student reviews: tap to play with sound, one at a time ---------- */
  (function () {
    var cards = $$('.rv');
    cards.forEach(function (card) {
      var v = $('video', card), b = $('.rv__play', card);
      if (!v || !b) return;
      b.addEventListener('click', function () {
        cards.forEach(function (o) { var ov = $('video', o); if (ov && ov !== v) ov.pause(); });
        v.controls = true;
        var pr = v.play();
        if (pr && pr.catch) pr.catch(function () {});
      });
      v.addEventListener('play', function () { card.classList.add('is-playing'); });
      v.addEventListener('pause', function () { card.classList.remove('is-playing'); });
      v.addEventListener('ended', function () { card.classList.remove('is-playing'); v.controls = false; v.load(); });
    });
  })();

  /* ---------- best work: tap a photo to see it large ---------- */
  (function () {
    var lb = $('[data-lb]'), tiles = $$('[data-zoom]');
    if (!lb || !tiles.length) return;
    var im = $('[data-lb-img]', lb), cap = $('[data-lb-cap]', lb), at = 0, from = null;
    function show(i) {
      at = (i + tiles.length) % tiles.length;
      var t = tiles[at], small = $('img', t);
      im.style.animation = 'none'; void im.offsetWidth; im.style.animation = '';
      im.src = t.getAttribute('data-zoom');
      im.alt = small ? small.alt : '';
      cap.textContent = t.getAttribute('data-cap') || '';
    }
    function open(i, el) { from = el; show(i); lb.hidden = false; d.documentElement.style.overflow = 'hidden'; $('[data-lb-close]', lb).focus(); }
    function close() { lb.hidden = true; d.documentElement.style.overflow = ''; if (from) from.focus({ preventScroll: true }); }
    tiles.forEach(function (t, i) {
      t.addEventListener('click', function () { open(i, t); });
      t.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i, t); } });
    });
    $('[data-lb-close]', lb).addEventListener('click', close);
    $('[data-lb-prev]', lb).addEventListener('click', function () { show(at - 1); });
    $('[data-lb-next]', lb).addEventListener('click', function () { show(at + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target === im || e.target.classList.contains('lb__fig')) close(); });
    d.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(at - 1);
      else if (e.key === 'ArrowRight') show(at + 1);
    });
  })();

  /* ---------- course picker: the WhatsApp message writes itself ---------- */
  (function () {
    var form = $('[data-picker]');
    if (!form || !SITE.picker) return;
    var out = $('[data-picker-out]', form), send = $('[data-picker-send]', form), boxes = $$('input[name="course"]', form);
    function list(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
    function update() {
      var picked = boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; });
      if (!picked.length) { out.textContent = SITE.picker.empty; send.classList.add('is-off'); return; }
      out.textContent = (picked.length === boxes.length ? 'All ' + boxes.length + ' courses' : picked.length + (picked.length === 1 ? ' course' : ' courses')) + ': ' + list(picked) + '.';
      send.classList.remove('is-off');
      send.href = wa(SITE.picker.message.replace('{courses}', list(picked)));
    }
    boxes.forEach(function (b) { b.addEventListener('change', update); });
    update();
  })();

  /* ---------- services: pick one, add a date ---------- */
  (function () {
    var form = $('[data-book]');
    if (!form || !SITE.book) return;
    var send = $('[data-book-send]', form), date = $('[data-book-date]', form);
    function nice(v) {
      if (!v) return '';
      var p = v.split('-'), dt = new Date(+p[0], +p[1] - 1, +p[2]);
      return dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    }
    function update() {
      var picked = $('input[name="service"]:checked', form);
      send.href = wa(SITE.book.message.replace('{service}', picked ? picked.value : '').replace('{date}', nice(date && date.value) || 'not fixed yet'));
    }
    form.addEventListener('change', update);
    if (date) { date.min = new Date().toISOString().slice(0, 10); date.addEventListener('input', update); }
    update();
  })();

  /* ---------- free guidance ---------- */
  (function () {
    var form = $('[data-help]');
    if (!form || !SITE.help) return;
    var q = $('[data-help-q]', form), send = $('[data-help-send]', form);
    function update() { send.href = wa(SITE.help.message.replace('{question}', (q.value || '').trim()).trim()); }
    q.addEventListener('input', update);
    update();
  })();

  /* ---------- phone menu: a small card, tap outside to close ---------- */
  (function () {
    var btn = $('[data-menu-btn]'), menu = $('[data-menu]');
    if (!btn || !menu) return;
    function set(open) { menu.hidden = !open; btn.setAttribute('aria-expanded', open ? 'true' : 'false'); btn.textContent = open ? 'Close' : 'Menu'; }
    btn.addEventListener('click', function (e) { e.stopPropagation(); set(menu.hidden); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    d.addEventListener('click', function (e) { if (!menu.hidden && !menu.contains(e.target)) set(false); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  })();

  /* ---------- phone dock: shows after the opening, hides on the brides stage ---------- */
  (function () {
    var dock = $('[data-dock]'), hero = $('[data-hero]'), brides = $('[data-brides]');
    if (!dock) return;
    function check() {
      var y = w.scrollY || w.pageYOffset || 0, on = !hero || y > hero.offsetHeight - w.innerHeight * 0.5;
      if (on && brides) { var t = pageTop(brides); if (y > t - w.innerHeight * 0.5 && y < t + brides.offsetHeight - w.innerHeight * 0.5) on = false; }
      dock.classList.toggle('is-on', on);
    }
    w.addEventListener('scroll', check, { passive: true });
    check();
  })();
})();
