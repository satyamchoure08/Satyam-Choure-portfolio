/* Nishan Group — Divya Heights
   One rAF scroll loop, one WhatsApp helper.
   Scenes: split-line headlines, scrubbed hero photo, horizontal pinned
   gallery, pinned walk, stacking cards, counters, progress bar.
   Reveals are frame driven, so content can never stay hidden. */
(function () {
  var root = document.documentElement;
  root.classList.add('js');

  var body = document.body;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  var WA = body.dataset.wa || '919825794371';
  var NAME = body.dataset.name || 'Nishan Group';
  var PROJECT = body.dataset.project || 'Nishan Divya Heights, Vaishnodevi Circle';

  function waLink(text) {
    return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text);
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-wa-link]'), function (a) {
    var msg = a.dataset.msg ||
      'Hi ' + NAME + ', I am interested in ' + PROJECT +
      '. Please send the plot list and the current rate.';
    a.setAttribute('href', waLink(msg));
    a.setAttribute('target', '_blank');
    a.setAttribute('rel', 'noopener');
  });

  /* ---------- split headlines into word masks ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-split]'), function (el) {
    var parts = el.innerHTML.split(/(<[^>]+>)/);
    var out = '', n = 0;
    parts.forEach(function (p) {
      if (p.charAt(0) === '<') { out += p; return; }
      out += p.replace(/[^\s]+/g, function (w) {
        n++;
        return '<span class="w" style="--i:' + n + '"><span>' + w + '</span></span>';
      });
    });
    el.innerHTML = out;
  });

  /* ---------- counters ---------- */
  function count(el) {
    var end = parseFloat(el.dataset.count);
    var t0 = null, dur = 1400;
    function step(t) {
      if (t0 === null) t0 = t;
      var p = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = end;
    }
    requestAnimationFrame(step);
    setTimeout(function () { el.textContent = end; }, dur + 400);
  }

  /* ---------- reveal, frame driven ---------- */
  var pending = Array.prototype.slice.call(
    document.querySelectorAll('[data-r],[data-split],[data-count]')
  );

  function revealNow() {
    var vh = window.innerHeight;
    pending = pending.filter(function (el) {
      var r = el.getBoundingClientRect();
      if (!(r.top < vh * 0.93 && r.bottom > -60)) return true;
      el.classList.add('in');
      if (el.hasAttribute('data-count') && !el.dataset.done) {
        el.dataset.done = '1';
        count(el);
      }
      return false;
    });
  }

  /* ---------- planner ---------- */
  var planner = document.getElementById('planner');
  if (planner) {
    var send = document.getElementById('send');
    var prev = document.getElementById('prev');
    function build() {
      var f = new FormData(planner);
      var floor = f.get('floor') || 'any floor';
      var use = f.get('use') || 'living in it';
      var visit = f.get('visit') || 'this week';
      var ask = visit === 'just send the details first'
        ? 'Please send the price list and availability first.'
        : 'I would like to see the sample flat ' + visit + '.';
      send.setAttribute('href', waLink(
        'Hi ' + NAME + ', I am interested in ' + PROJECT + '.\n\n' +
        'Floor: ' + floor + '\n' +
        'Purpose: ' + use + '\n\n' + ask
      ));
      send.setAttribute('target', '_blank');
      send.setAttribute('rel', 'noopener');
      prev.textContent = floor.charAt(0).toUpperCase() + floor.slice(1) + ' · ' + use + '. ' +
        (visit === 'just send the details first' ? 'Details first.' : 'Visit ' + visit + '.');
    }
    planner.addEventListener('change', build);
    build();
  }

  /* ---------- scroll scenes ---------- */
  var top = document.getElementById('top');
  var fab = document.querySelector('.fab');
  var prog = document.querySelector('.prog i');
  var hpin = document.querySelector('[data-hpin]');
  var hpinTrack = hpin ? hpin.querySelector('.hpin__track') : null;
  var scrub = Array.prototype.slice.call(document.querySelectorAll('[data-scrub]'));
  var pinStage = document.querySelector('.pin__stage');
  var pinItems = Array.prototype.slice.call(document.querySelectorAll('.pin__item'));
  var pinShots = Array.prototype.slice.call(document.querySelectorAll('.pin__media img'));
  var stacks = Array.prototype.slice.call(document.querySelectorAll('.stack__card'));
  var ticking = false;

  function setPin(i) {
    pinItems.forEach(function (el, n) { el.classList.toggle('is-on', n === i); });
    pinShots.forEach(function (el, n) { el.classList.toggle('is-on', n === i); });
  }

  var floors = Array.prototype.slice.call(document.querySelectorAll('.floor'));

  function frame() {
    var y = window.scrollY;
    var vh = window.innerHeight;

    if (top) top.classList.toggle('is-stuck', y > 12);
    if (fab) fab.classList.toggle('is-on', y > vh * 0.7);
    if (prog) {
      var max = document.documentElement.scrollHeight - vh;
      prog.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    }

    revealNow();

    for (var fi = 0; fi < floors.length; fi++) {
      var fr = floors[fi].getBoundingClientRect();
      floors[fi].classList.toggle('on', fr.top < vh * 0.62 && fr.bottom > vh * 0.18);
    }

    if (!reduce.matches) {
      scrub.forEach(function (el) {
        var r = el.getBoundingClientRect();
        var p = 1 - (r.top + r.height / 2) / (vh + r.height / 2);
        p = Math.min(Math.max(p, 0), 1);
        el.style.transform = 'scale(' + (1.08 - p * 0.08) + ')';
      });

      if (hpin && hpinTrack) {
        var hr = hpin.getBoundingClientRect();
        var total = hpin.offsetHeight - vh;
        var hp = total > 0 ? Math.min(Math.max(-hr.top / total, 0), 1) : 0;
        var dist = hpinTrack.scrollWidth - hpinTrack.parentElement.clientWidth;
        hpinTrack.style.transform = 'translate3d(' + (-hp * Math.max(dist, 0)) + 'px,0,0)';
      }

      if (pinStage && pinItems.length) {
        var pr = pinStage.getBoundingClientRect();
        var pt = pinStage.offsetHeight - vh;
        var pp = pt > 0 ? Math.min(Math.max(-pr.top / pt, 0), 0.999) : 0;
        setPin(Math.min(pinItems.length - 1, Math.floor(pp * pinItems.length)));
      }

      stacks.forEach(function (card) {
        var r = card.getBoundingClientRect();
        var p = Math.min(Math.max((vh * 0.72 - r.top) / (vh * 0.5), 0), 1);
        card.style.transform = 'translateY(' + ((1 - p) * 24) + 'px)';
        card.style.opacity = String(0.4 + p * 0.6);
      });
    }

    ticking = false;
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(frame);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  window.addEventListener('load', revealNow);
  frame();
  if (pinItems.length) setPin(0);

  /* ---------- magnetic buttons ---------- */
  if (window.matchMedia('(pointer:fine)').matches && !reduce.matches) {
    Array.prototype.forEach.call(document.querySelectorAll('.btn'), function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) / 6) + 'px,' +
          ((e.clientY - r.top - r.height / 2) / 6) + 'px)';
      });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
  }

  /* ---------- menu ---------- */
  var burger = document.querySelector('.burger');
  var mob = document.getElementById('mob');
  if (burger && mob) {
    burger.addEventListener('click', function () {
      var open = burger.getAttribute('aria-expanded') === 'true';
      burger.setAttribute('aria-expanded', String(!open));
      burger.setAttribute('aria-label', open ? 'Open menu' : 'Close menu');
      mob.classList.toggle('is-open', !open);
    });
    mob.addEventListener('click', function (e) {
      if (!e.target.closest('a')) return;
      burger.setAttribute('aria-expanded', 'false');
      mob.classList.remove('is-open');
    });
  }

  /* ---------- image viewer: "This home" and "All images" ---------- */
  var lb = document.getElementById('lb');
  var triggers = Array.prototype.slice.call(document.querySelectorAll('[data-lb]'));
  if (lb && triggers.length) {
    var lbImg = document.getElementById('lb-img');
    var lbCap = document.getElementById('lb-cap');
    var lbCount = document.getElementById('lb-count');
    var lbAsk = document.getElementById('lb-ask');
    var lbStrip = document.getElementById('lb-strip');
    var lbGrid = document.getElementById('lb-grid');
    var lbAllN = document.getElementById('lb-all-n');
    var lbTabs = Array.prototype.slice.call(lb.querySelectorAll('[data-lbtab]'));
    var lbPanels = Array.prototype.slice.call(lb.querySelectorAll('[data-lbpanel]'));
    var at = 0, lastFocus = null;

    function capOf(t) {
      var img = t.querySelector('img');
      return t.dataset.cap || (img && img.alt) || 'Image';
    }
    function panel(name) {
      lbPanels.forEach(function (p) { p.hidden = p.dataset.lbpanel !== name; });
      lbTabs.forEach(function (t) {
        var on = t.dataset.lbtab === name;
        t.classList.toggle('is-on', on);
        t.setAttribute('aria-selected', String(on));
      });
    }
    function show(i) {
      at = (i + triggers.length) % triggers.length;
      var t = triggers[at];
      lbImg.src = t.dataset.lb;
      lbImg.alt = capOf(t);
      lbCap.textContent = capOf(t);
      lbCount.textContent = (at + 1) + ' of ' + triggers.length;
      lbAsk.href = waLink('Hi ' + NAME + ', I saw the image "' + capOf(t) + '" of ' +
        PROJECT + ' on your website. Please send me more details about it.');
      Array.prototype.forEach.call(lbStrip.children, function (b, n) {
        b.classList.toggle('is-on', n === at);
        if (n === at) lbStrip.scrollLeft = b.offsetLeft - lbStrip.clientWidth / 2 + b.offsetWidth / 2;
      });
      panel('project');
      lb.hidden = false;
      document.body.classList.add('lb-open');
      requestAnimationFrame(function () { lb.classList.add('is-on'); });
    }
    function close() {
      lb.classList.remove('is-on');
      document.body.classList.remove('lb-open');
      setTimeout(function () { lb.hidden = true; }, 260);
      if (lastFocus) lastFocus.focus();
    }

    /* thumbnails: the images of this home */
    triggers.forEach(function (t, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lb__thumb';
      b.setAttribute('aria-label', 'Open: ' + capOf(t));
      b.innerHTML = '<img src="' + t.dataset.lb + '" alt="" loading="lazy" decoding="async">';
      b.addEventListener('click', function () { show(i); });
      lbStrip.appendChild(b);
    });

    /* the grid: every image on this site */
    triggers.forEach(function (t, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lb__cell';
      b.innerHTML = '<img src="' + t.dataset.lb + '" alt="" loading="lazy" decoding="async">' +
        '<span>' + capOf(t) + '</span>';
      b.addEventListener('click', function () { show(i); lbGrid.parentNode.scrollTop = 0; });
      lbGrid.appendChild(b);
    });
    lbAllN.textContent = String(triggers.length);

    triggers.forEach(function (t, i) {
      t.addEventListener('click', function () { lastFocus = t; show(i); });
    });
    lbTabs.forEach(function (t) {
      t.addEventListener('click', function () { panel(t.dataset.lbtab); });
    });
    lb.querySelector('.lb__close').addEventListener('click', close);
    lb.querySelector('[data-lb-prev]').addEventListener('click', function () { show(at - 1); });
    lb.querySelector('[data-lb-next]').addEventListener('click', function () { show(at + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(at + 1);
      if (e.key === 'ArrowLeft') show(at - 1);
    });
  }
})();
