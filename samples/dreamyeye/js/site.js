/* Dreamyeye Academy. Plain script, no build step. */
(function () {
  'use strict';
  var d = document, w = window, S = w.SITE || {}, root = d.documentElement;
  var reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var small = w.matchMedia('(max-width: 820px), (max-aspect-ratio: 4/5)');

  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function clamp(v, a, b) { a = a === undefined ? 0 : a; b = b === undefined ? 1 : b; return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { t = clamp(t); return t * t * (3 - 2 * t); }
  function near(a, b, dt, k) { return a + (b - a) * (1 - Math.exp(-dt / k)); }
  function wa(t) { return 'https://wa.me/' + S.whatsapp + '?text=' + encodeURIComponent(t); }
  function pageTop(el) { return el.getBoundingClientRect().top + w.scrollY; }
  function drawn(im, fn) { if (im.decode) im.decode().then(fn, fn); else fn(); }
  function list(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }

  /* How much this device can take. 0 = everything, 1 = lighter drawing, 2 = simple fade between four pictures.
     It is set here from what the browser reports, and raised by itself if the opening cannot keep up while scrolling. */
  var net = w.navigator.connection || {}, tier = 0;
  if (net.saveData || /(^|-)(2g|3g)$/.test(net.effectiveType || '') || (w.navigator.deviceMemory || 8) <= 2 || (w.navigator.hardwareConcurrency || 8) <= 2) tier = 2;

  var vw = 0, vh = 0, sy = 0, scenes = [], lenis = null, movedAt = 0;
  if (!reduce && w.Lenis && w.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    try { lenis = new w.Lenis({ lerp: 0.115, anchors: true }); } catch (e) { lenis = null; }
  }

  /* ---------- 1. the veil: real frames of her class video, moved by the scroll. The name is tracked to the cloth. ---------- */
  (function () {
    var el = $('[data-veil]'); if (!el) return;
    var stage = $('.veil__stage', el), cv = $('[data-veil-canvas]', el), cx = cv.getContext('2d', { alpha: false });
    var intro = $('[data-veil-intro]', el), panel = $('[data-veil-panel]', el), text = $('[data-veil-text]', el), cloth = S.cloth || [];
    var TOTAL = 124;
    var SETS = {
      d: { n: 63, step: 2, x: 64, y: 200, w: 1376, h: 1560, dir: 'seq/d/', last: 'seq/d-last.webp', name: 'img/zari.webp', nameW: 1085, nameX: 752, nameY: 1150 },
      m: { n: 42, step: 3, x: 64, y: 0, w: 1376, h: 2560, dir: 'seq/m/', last: 'seq/m-last.webp', name: 'img/zari-m.webp', nameW: 1010, nameX: 752, nameY: 1175 }
    };
    var set = null, top = 0, range = 1, sw = 0, sh = 0, dpr = 1, ps = -1, shown = null, dirty = true, phone = false, panelW = 0, slow = 0, count = 0, drew = 0, V = '?v=2';
    var KEYS = [0, 44, 84, 124];

    function start(k) {
      var c = SETS[k];
      if (c.blob) return c;
      c.blob = []; c.bmp = []; c.busy = []; c.keep = []; c.key = [];
      c.nameImg = new Image(); c.nameImg.onload = function () { drawn(c.nameImg, function () { c.nameOk = true; dirty = true; }); }; c.nameImg.src = c.name + V;
      if (tier > 1) simple(c, k); else frames(c, k);
      return c;
    }
    // weak devices: four plain pictures, no frames
    function simple(c, k) {
      if (c.simple) return; c.simple = true;
      function get(i) { var im = new Image(); im.onload = function () { drawn(im, function () { c.key[i] = im; dirty = true; }); }; im.src = 'seq/' + k + '-k' + i + '.webp'; }
      get(0); wake(function () { get(1); get(2); get(3); });
    }
    // nothing more is downloaded until the visitor makes a first move
    var moved = false, waiting = [];
    function wake(fn) { if (moved || w.scrollY > 4) fn(); else waiting.push(fn); }
    function go() { if (moved) return; moved = true; waiting.forEach(function (f) { f(); }); waiting = []; }
    ['scroll', 'wheel', 'touchstart', 'pointermove', 'keydown'].forEach(function (n) { w.addEventListener(n, go, { passive: true, once: true }); });
    function drop() {
      // step down for good on this visit
      tier++; slow = count = 0; dirty = true;
      if (tier > 1) simple(set, phone ? 'm' : 'd');
      size();
    }
    function frames(c, k) {
      var order = [], seen = {}, i, s;
      function add(j) { if (j >= 0 && j < c.n && !seen[j]) { seen[j] = 1; order.push(j); } }
      for (i = 0; i < 4; i++) add(i);
      add(c.n - 1);
      for (s = 8; s >= 1; s = s >> 1) for (i = 0; i < c.n; i += s) { add(i); if (s === 4) c.keep[i] = 1; }
      c.keep[c.n - 1] = 1;
      var at = 0;
      function next() {
        if (at >= order.length || tier > 1) return;
        var j = order[at++];
        fetch(c.dir + (j < 10 ? '0' : '') + j + '.avif' + V).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) {
          c.blob[j] = b;
          if (c.keep[j] || j < 5) decode(c, j);
        }).catch(function () {
          return new Promise(function (ok) { var im = new Image(); im.onload = function () { c.bmp[j] = im; c.keep[j] = 1; dirty = true; ok(); }; im.onerror = function () { if (j === 0 && tier < 2) { tier = 1; drop(); } ok(); }; im.src = c.dir + (j < 10 ? '0' : '') + j + '.avif' + V; });
        }).then(function () { if (moved || w.scrollY > 4) next(); });
      }
      next();
      wake(function () { for (i = 0; i < 6; i++) next(); });
      c.lastImg = new Image(); c.lastImg.onload = function () { drawn(c.lastImg, function () { c.lastOk = true; dirty = true; }); };
      wake(function () { setTimeout(function () { c.lastImg.src = c.last; }, 600); });
    }
    function decode(c, j) {
      if (c.bmp[j] || c.busy[j] || !c.blob[j]) return;
      c.busy[j] = 1;
      var done = function (b) { c.bmp[j] = b; c.busy[j] = 0; dirty = true; };
      if (w.createImageBitmap) w.createImageBitmap(c.blob[j]).then(done).catch(function () { viaImg(c, j, done); });
      else viaImg(c, j, done);
    }
    function viaImg(c, j, done) {
      if (j === 0 && c.failed) return;
      var im = new Image(), url = URL.createObjectURL(c.blob[j]);
      im.onload = function () { done(im); }; im.onerror = function () { c.busy[j] = 2; if (j === 0 && tier < 2) { c.failed = true; tier = 1; drop(); } }; im.src = url;
    }
    function tend(c, i) {
      for (var j = Math.max(0, i - 5); j <= Math.min(c.n - 1, i + 7); j++) decode(c, j);
      for (j = 0; j < c.n; j++) if (c.bmp[j] && !c.keep[j] && Math.abs(j - i) > 12 && j > 4) { if (c.bmp[j].close) c.bmp[j].close(); c.bmp[j] = null; }
    }
    function closest(c, i) {
      for (var k = 0; k < c.n; k++) { if (c.bmp[i - k]) return i - k; if (c.bmp[i + k]) return i + k; }
      return -1;
    }
    // how far the veil has come down at each point of the scroll. It slows where only her eyes show.
    var P = [0, 0.05, 0.31, 0.45, 0.78, 1], F = [0, 0, 34, 44, 124, 124];
    function frameAt(p) {
      for (var i = 1; i < P.length; i++) if (p <= P[i]) {
        var t = (p - P[i - 1]) / (P[i] - P[i - 1]), a = F[i - 1], b = F[i];
        if (i === 2) t = t * t * (2 - t);
        if (i === 4) t = t * (1 - 0.25 * (1 - t)) + 0.0;
        return a + (b - a) * clamp(t);
      }
      return TOTAL;
    }
    function camera(p) {
      var c = set, s, ox, oy;
      if (phone) {
        s = Math.max(sw / c.w, sh / c.h) * 1.012;
        return { s: s, x: (sw - c.w * s) / 2, y: (sh - c.h * s) / 2, edge: 0 };
      }
      var s0 = Math.max(sw / c.w, sh / c.h) * 1.022, x0 = (sw - c.w * s0) / 2, y0 = -(c.h * s0 - sh) * 0.765;
      var s1 = Math.max((sw - panelW) / 1290, sh * 0.385 / 535, sh * 0.62 / 1025) * 1.03;
      var x1 = panelW + (sw - panelW) * 0.5 - 717 * s1, y1 = sh * 0.385 - 535 * s1;
      // while the veil passes her eyes the camera tilts up, so they sit a third of the way down the screen
      var yEyes = clamp(sh * 0.35 - 662 * s0, sh - c.h * s0, 0);
      var t = ease((p - 0.40) / 0.42), edge = panelW * ease((p - 0.50) / 0.32);
      s = Math.max(Math.exp(lerp(Math.log(s0), Math.log(s1), t)), (sw - edge) / c.w * 1.004); ox = lerp(x0, x1, t); oy = lerp(lerp(y0, yEyes, ease((p - 0.15) / 0.21)), y1, t);
      ox = Math.min(edge, Math.max(ox, sw - c.w * s)); oy = clamp(oy, sh - c.h * s, 0);
      return { s: s, x: ox, y: oy, edge: edge };
    }
    function draw(f, p) {
      var c = set, i = f / c.step, i0 = Math.min(c.n - 1, Math.floor(i)), a = i - i0, cam = camera(p), A = c.bmp[i0], B = c.bmp[Math.min(c.n - 1, i0 + 1)], D = dpr, q = 0, lite = tier > 1 && c.key[0];
      if (lite) {
        while (q < 2 && f > KEYS[q + 1]) q++;
        A = c.key[q] || c.key[0]; B = c.key[q + 1]; a = ease(((f - KEYS[q]) / (KEYS[q + 1] - KEYS[q]) - 0.2) / 0.6);
      } else if (tier) { if (a > 0.5 && B) { i0 = Math.min(c.n - 1, i0 + 1); A = B; } a = 0; }
      if (!A) { var k = closest(c, i0); if (k < 0) return false; A = c.bmp[k]; B = null; }
      cx.setTransform(D, 0, 0, D, 0, 0); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; cx.imageSmoothingQuality = 'high';
      var follow = lite || !B ? 0 : 1 - ease((f - 18) / 8);
      if (!(lite && a > 0.99 && B)) put(A, i0 * c.step, 1); if (B && a > 0.02 && (lite || i0 < c.n - 1)) put(B, (i0 + 1) * c.step, a);
      cx.setTransform(D, 0, 0, D, 0, 0); cx.globalAlpha = 1;
      if (!lite && c.lastOk && f > TOTAL - 1.5) { cx.globalAlpha = clamp((f - TOTAL + 1.5) / 1.4); cx.drawImage(c.lastImg, cam.x, cam.y, c.w * cam.s, c.h * cam.s); cx.globalAlpha = 1; }
      var light = ease((p - 0.03) / 0.36);
      if (light < 0.995) {
        cx.globalCompositeOperation = 'multiply';
        cx.fillStyle = 'rgb(' + Math.round(lerp(150, 255, light)) + ',' + Math.round(lerp(112, 255, light)) + ',' + Math.round(lerp(118, 255, light)) + ')';
        cx.fillRect(0, 0, sw, sh); cx.globalCompositeOperation = 'source-over';
      }
      if (c.nameOk && cloth.length) {
        var mm = at(f), z = c.nameW / c.nameImg.width;
        cx.setTransform(D * cam.s, 0, 0, D * cam.s, D * (cam.x - c.x * cam.s), D * (cam.y - c.y * cam.s));
        cx.transform(mm[0], mm[1], -mm[1], mm[0], mm[2], mm[3]);
        if (lite) cx.globalAlpha = q ? 0 : 1 - a;
        cx.drawImage(c.nameImg, c.nameX - c.nameW / 2, c.nameY - z * c.nameImg.height / 2, c.nameW, z * c.nameImg.height);
      }
      return true;
      function put(im, k, alpha) {
        cx.globalAlpha = alpha; cx.setTransform(D * cam.s, 0, 0, D * cam.s, D * (cam.x - c.x * cam.s), D * (cam.y - c.y * cam.s));
        if (follow > 0.01 && cloth.length) {
          // from where the cloth is in frame k to where it should be at f: C(f) * C(k)^-1
          var m = at(f), n = cloth[Math.min(TOTAL, k)], q = n[0] * n[0] + n[1] * n[1], ra = (m[0] * n[0] + m[1] * n[1]) / q, rb = (m[1] * n[0] - m[0] * n[1]) / q;
          var tx = m[2] - (ra * n[2] - rb * n[3]), ty = m[3] - (rb * n[2] + ra * n[3]);
          cx.transform(lerp(1, ra, follow), rb * follow, -rb * follow, lerp(1, ra, follow), tx * follow, ty * follow);
        }
        cx.drawImage(im, c.x, c.y, c.w, c.h);
      }
    }
    function at(f) { var i = Math.floor(f), m0 = cloth[Math.min(TOTAL, i)], m1 = cloth[Math.min(TOTAL, i + 1)], q = f - i; return [lerp(m0[0], m1[0], q), lerp(m0[1], m1[1], q), lerp(m0[2], m1[2], q), lerp(m0[3], m1[3], q)]; }
    function size() {
      // the canvas never holds more pixels than the frames can fill
      var most = tier ? (phone ? 0.42e6 : 1.1e6) : (phone ? 0.9e6 : 2e6);
      dpr = Math.min(2, w.devicePixelRatio || 1, Math.sqrt(most / Math.max(1, sw * sh)));
      var W = Math.round(sw * dpr), H = Math.round(sh * dpr);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      shown = null; dirty = true;
    }
    scenes.push({
      measure: function () {
        phone = small.matches; sw = stage.clientWidth; sh = stage.clientHeight; top = pageTop(el); range = Math.max(1, el.offsetHeight - sh);
        set = start(phone ? 'm' : 'd'); if (tier > 1) simple(set, phone ? 'm' : 'd'); panelW = phone ? 0 : panel.offsetWidth;
        size();
      },
      update: function (now, dt) {
        if (sy > top + range + sh * 1.05) return;
        var p = clamp((sy - top) / range);
        // only frames drawn while the page is really moving are counted
        if (tier < 2 && !reduce && moved && now - movedAt < 120 && p > 0.02 && p < 0.98) {
          count++; if (dt > 34) slow++;
          if (count >= 24) { if (slow > 11) { drop(); } else slow = count = 0; }
        }
        if (reduce) p = p > 0.12 ? 1 : 0;
        ps = ps < 0 || reduce ? p : near(ps, p, dt, 95);
        if (Math.abs(p - ps) < 0.0004) ps = p;
        // before anyone scrolls the cloth sways a little, as it did in the video
        var sway = reduce || tier ? 0 : (1 - ease(ps / 0.06)) * 3.4 * (1 - Math.cos(now / 1500));
        var f = clamp(frameAt(ps) + sway, 0, TOTAL);
        // when the page stops, settle on one sharp frame
        if (!sway && ps === p) f = near(shown ? shown.f : f, Math.round(f / set.step) * set.step, dt, 110);
        if (tier < 2) tend(set, Math.round(f / set.step));
        if (dirty || !shown || ((Math.abs(shown.f - f) > 0.012 || shown.p !== ps) && !(sway && ps === 0 && now - drew < 30))) {
          drew = now;
          if (draw(f, ps)) { shown = { f: f, p: ps }; dirty = false; if (!el.classList.contains('is-live')) el.classList.add('is-live'); }
        }
        var out = ease(ps / 0.13); intro.style.opacity = 1 - out; intro.style.transform = 'translate3d(0,' + (out * 70).toFixed(1) + 'px,0)'; intro.style.visibility = out > 0.99 ? 'hidden' : '';
        if (phone) {
          var o = ease((ps - 0.70) / 0.18); panel.style.opacity = 1; panel.style.visibility = o < 0.002 ? 'hidden' : 'visible'; panel.style.transform = 'translate3d(0,' + ((1 - o) * 100.5).toFixed(2) + '%,0)'; text.style.transform = ''; text.style.opacity = '';
        } else {
          var e = ease((ps - 0.50) / 0.32), g = ease((ps - 0.62) / 0.24); panel.style.opacity = ''; panel.style.visibility = e < 0.002 ? 'hidden' : 'visible';
          panel.style.transform = 'translate3d(' + ((e - 1) * 100.5).toFixed(3) + '%,0,0)'; text.style.transform = 'translate3d(' + ((1 - g) * 9).toFixed(2) + 'vw,0,0)'; text.style.opacity = g;
        }
      }
    });
  })();

  /* ---------- pictures come out from behind cloth: the edge of the mask hangs like a drape while it moves ---------- */
  function unveil(box) {
    if (box.classList.contains('is-open')) return;
    box.classList.add('is-open');
    if (reduce) return;
    var way = box.getAttribute('data-unveil') || 'down', im = $('img', box), t0 = performance.now(), T = 1500, N = 16;
    (function step(now) {
      var t = clamp((now - t0) / T), e = 1 - Math.pow(1 - t, 3), sag = 0.2 * Math.sin(Math.PI * Math.pow(t, 0.6)), pts = [], i, u, v;
      for (i = 0; i <= N; i++) {
        u = i / N; v = lerp(-0.22, 1.02, e) + sag * Math.sin(Math.PI * u) * (1 - 0.35 * Math.cos(2 * Math.PI * u + 0.6));
        v = clamp(v, 0, 1);
        pts.push(way === 'down' ? [u, v] : way === 'up' ? [u, 1 - v] : way === 'right' ? [v, u] : [1 - v, u]);
      }
      pts = way === 'down' ? pts.concat([[1, 0], [0, 0]]) : way === 'up' ? pts.concat([[1, 1], [0, 1]]) : way === 'right' ? pts.concat([[0, 1], [0, 0]]) : pts.concat([[1, 1], [1, 0]]);
      box.style.clipPath = 'polygon(' + pts.map(function (q) { return (q[0] * 100).toFixed(2) + '% ' + (q[1] * 100).toFixed(2) + '%'; }).join(',') + ')';
      if (im) im.style.transform = 'scale(' + (1.14 - 0.14 * e).toFixed(4) + ')';
      if (t < 1) w.requestAnimationFrame(step); else { box.style.clipPath = 'none'; if (im) im.style.transform = ''; }
    })(t0);
  }
  function seen(els, fn, opt) {
    if (!('IntersectionObserver' in w)) { els.forEach(function (e) { fn(e, true); }); return; }
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { fn(x.target, x.isIntersecting, io); }); }, opt || {});
    els.forEach(function (e) { io.observe(e); });
  }
  // a box that is clipped away has no visible area, so its parent is what gets watched
  seen($$('[data-unveil]').map(function (b) { b.parentNode._veil = b; return b.parentNode; }), function (e, on, io) { if (on) { unveil(e._veil); if (io) io.unobserve(e); } }, { threshold: 0.22 });

  /* ---------- 2. small pictures pop out between the words ---------- */
  seen($$('.say__pic'), function (e, on, io) { if (on) { e.classList.add('is-in'); if (io) io.unobserve(e); } }, { rootMargin: '0px 0px -16% 0px' });

  /* ---------- 3. finished looks: the row slides as you scroll, eyes stay on one line ---------- */
  (function () {
    var el = $('[data-strip]'); if (!el) return;
    var track = $('[data-track]', el), looks = $$('[data-look]', el), top = 0, dist = 0, x = null, pos = [];
    scenes.push({
      measure: function () {
        dist = Math.max(0, track.scrollWidth - vw); el.style.height = Math.round(vh + dist * (small.matches ? 0.86 : 0.92)) + 'px'; top = pageTop(el);
        pos = looks.map(function (l) { return { l: l.offsetLeft, w: l.offsetWidth, im: $('img', l) }; });
      },
      update: function (now, dt) {
        if (sy + vh * 1.2 < top || sy > top + el.offsetHeight + vh * 0.2) return;
        var p = clamp((sy - top) / Math.max(1, el.offsetHeight - vh)), t = -dist * p;
        x = x === null || reduce ? t : near(x, t, dt, 85);
        track.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
        for (var i = 0; i < pos.length; i++) {
          var c = (pos[i].l + pos[i].w / 2 + x - vw / 2) / vw;
          if (c > -1.1 && c < 1.2 && !reduce) pos[i].im.style.transform = 'scale(1.1) translate3d(' + (-c * 4.4).toFixed(2) + '%,0,0)';
        }
      }
    });
  })();

  /* ---------- 4. bare face to bride: the made-up face opens from the eyes ---------- */
  (function () {
    var el = $('[data-face]'); if (!el) return;
    var after = $('[data-face-after]', el), frame = $('.face__frame', el), top = 0, range = 1, ps = -1, EYE = 0.40;
    function measureEye() {
      // on a phone the frame crops the photo, so work out where the eye line lands
      var im = $('img', frame), r = frame.clientWidth / frame.clientHeight, ir = (im.naturalWidth || 960) / (im.naturalHeight || 1290);
      if (r > ir) { var shownH = r > 0 ? ir / r : 1, off = (1 - shownH) * (small.matches ? 0.32 : 0.5); EYE = (0.40 - off) / shownH; } else EYE = 0.40;
    }
    scenes.push({
      measure: function () { top = pageTop(el); range = Math.max(1, el.offsetHeight - vh); measureEye(); },
      update: function (now, dt) {
        if (sy + vh < top || sy > top + range + vh) return;
        var p = clamp((sy - top + vh * 0.25) / (range + vh * 0.25)); ps = ps < 0 || reduce ? p : near(ps, p, dt, 90);
        if (reduce) ps = 1;
        var slit = 0.066 * ease((ps - 0.05) / 0.13), open = ease((ps - 0.34) / 0.48);
        var a = clamp(EYE - slit - (EYE - slit) * open), b = clamp(1 - EYE - slit - (1 - EYE - slit) * open);
        after.style.clipPath = 'inset(' + (a * 100).toFixed(2) + '% 0 ' + (b * 100).toFixed(2) + '% 0)';
      }
    });
  })();

  /* ---------- 5. courses ---------- */
  (function () {
    var el = $('[data-courses]'); if (!el) return;
    var rows = $$('[data-course]', el), pics = $$('[data-course-pics] img', el), on = 0, z = 1;
    function show(i) {
      if (i === on || !pics[i]) return;
      pics[on].classList.remove('is-on'); pics[on].classList.add('is-was');
      var was = pics[on], now = pics[i]; on = i; now.classList.remove('is-was'); now.classList.add('is-on'); now.style.zIndex = ++z;
      if (!reduce && now.animate) now.animate([{ clipPath: 'inset(50% 0 50% 0)', transform: 'scale(1.1)' }, { clipPath: 'inset(0 0 0 0)', transform: 'scale(1)' }], { duration: 720, easing: 'cubic-bezier(.2,.7,.2,1)' }).onfinish = function () { was.classList.remove('is-was'); };
      else was.classList.remove('is-was');
    }
    function open(i, yes) {
      rows.forEach(function (r, k) { var o = k === i && yes; r.classList.toggle('is-open', o); $('[data-course-btn]', r).setAttribute('aria-expanded', o ? 'true' : 'false'); });
      if (yes) show(i);
      setTimeout(measure, 640);
    }
    rows.forEach(function (r, i) {
      $('[data-course-btn]', r).addEventListener('click', function () { open(i, !r.classList.contains('is-open')); });
      r.addEventListener('mouseenter', function () { if (!small.matches) show(i); });
    });
    $('.courses__list', el).addEventListener('mouseleave', function () { var o = rows.findIndex(function (r) { return r.classList.contains('is-open'); }); if (o > -1 && !small.matches) show(o); });

    var form = $('[data-ask]'), boxes = $$('input', form), send = $('[data-ask-send]', form), note = $('[data-ask-note]', form), adds = $$('[data-add]', el), first = note.textContent;
    function update() {
      var picked = boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; });
      adds.forEach(function (a) { var n = a.getAttribute('data-add'), y = picked.indexOf(n) > -1; a.setAttribute('aria-pressed', y ? 'true' : 'false'); a.textContent = y ? n + ' is in your message' : 'Add ' + n + ' to my message'; });
      send.href = wa(picked.length ? 'Hi Kavita, COURSE.\nI want to learn: ' + list(picked) + '.\nPlease share the batch dates and the fee.' : 'Hi Kavita, COURSE.\nPlease share the batch dates and the fee.');
      note.textContent = picked.length ? 'Your message says: I want to learn ' + list(picked).toLowerCase() + '. Please share the batch dates and the fee.' : first;
    }
    boxes.forEach(function (b) { b.addEventListener('change', update); });
    adds.forEach(function (a) { a.addEventListener('click', function () { var b = boxes.filter(function (x) { return x.value === a.getAttribute('data-add'); })[0]; b.checked = !b.checked; update(); }); });
    update();
  })();

  /* ---------- 6. the class: same bride, a different student each time ---------- */
  $$('[data-cut]').forEach(function (el) {
    var im = $$('img', el), i = 0, id = 0, ms = +el.getAttribute('data-cut') || 1500;
    // the next picture is decoded first, and the last one stays underneath, so there is never an empty moment
    function tick() {
      var n = (i + 1) % im.length, now = im[n], was = im[i]; if (!now.complete || !now.naturalWidth) return;
      drawn(now, function () { im.forEach(function (x) { x.removeAttribute('data-was'); }); was.removeAttribute('data-on'); was.setAttribute('data-was', ''); now.setAttribute('data-on', ''); i = n; });
    }
    seen([el], function (e, on) { if (on) im.forEach(function (x) { x.loading = 'eager'; }); }, { rootMargin: '120% 0px' });
    seen([el], function (e, on) { clearInterval(id); if (on && !reduce) id = setInterval(tick, ms); }, { threshold: 0.25 });
  });

  /* ---------- 7. student reviews ---------- */
  (function () {
    var el = $('[data-voices]'); if (!el) return;
    var screen = $('[data-screen]', el), v = $('[data-video]', el), play = $('[data-play]', el), word = $('span', play), rows = $$('[data-voice]', el);
    function go() { var r = v.play(); if (r && r.catch) r.catch(function () {}); }
    play.addEventListener('click', function () { if (v.paused) go(); else v.pause(); });
    v.addEventListener('play', function () { screen.classList.add('is-playing'); word.textContent = 'Pause'; play.setAttribute('aria-label', 'Pause this review'); });
    v.addEventListener('pause', function () { screen.classList.remove('is-playing'); word.textContent = 'Play'; play.setAttribute('aria-label', "Play this student's review"); });
    rows.forEach(function (r) {
      r.addEventListener('click', function () {
        var n = r.getAttribute('data-voice');
        if (r.getAttribute('aria-pressed') === 'true') { play.click(); return; }
        rows.forEach(function (x) { x.setAttribute('aria-pressed', x === r ? 'true' : 'false'); });
        v.pause(); v.poster = 'img/' + n + '.webp'; v.src = 'media/' + n + '.mp4'; go();
        // the video is what gets masked, not the box around it: a masked box counts as out of sight and would pause itself
        if (!reduce && v.animate) v.animate([{ clipPath: 'inset(34% 0 66% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 760, easing: 'cubic-bezier(.2,.7,.2,1)' });
        // on a phone the list sits under the video, so bring the video back into view
        var b = screen.getBoundingClientRect(); if (b.top < -b.height * 0.25) w.scrollTo({ top: w.scrollY + b.top, behavior: reduce ? 'auto' : 'smooth' });
      });
    });
    seen([screen], function (e, on) { if (!on && !v.paused) v.pause(); }, { threshold: 0.05 });
  })();

  /* ---------- 9. brides: scrolling changes them, and they keep changing slowly when you stop ---------- */
  (function () {
    var el = $('[data-brides]'); if (!el) return;
    var wins = $$('[data-bw]', el).map(function (b) { return { b: b, z: 1 }; }), order = [1, 0, 2], total = S.brides || 12, next = 4, turn = 0, ready = {};
    var quote = $('[data-quote]', el), quotes = S.quotes || [], qi = 0, changes = 0, top = 0, range = 1, N = 0, idle = 0, paused = reduce, loaded = false, lastAt = 0;
    var btn = $('[data-pause]', el);
    function src(n) { return 'img/bride-' + (n < 10 ? '0' : '') + n + (small.matches || tier > 1 ? '-s' : '') + '.webp'; }
    function load() { if (loaded) return; loaded = true; for (var n = 1; n <= total; n++) (function (n) { var i = new Image(); i.onload = function () { ready[n] = i; }; i.src = src(n); })(n); }
    function pick(n) { var tries = 0; while (!ready[n] && tries++ < total) n = n % total + 1; return ready[n] ? n : 0; }
    function put(win, n) {
      var im = new Image(), old = $$('img', win.b);
      im.src = ready[n].src; im.alt = 'Bridal makeup by the academy'; im.style.zIndex = ++win.z;
      drawn(im, function () {
        win.b.appendChild(im);
        function clear() { old.forEach(function (o) { o.remove(); }); }
        if (!reduce && im.animate) im.animate([{ clipPath: 'inset(37.5% 0 62.5% 0)', transform: 'scale(1.07)' }, { clipPath: 'inset(0 0 0 0)', transform: 'scale(1)' }], { duration: 820, easing: 'cubic-bezier(.22,.7,.2,1)' }).onfinish = clear; else clear();
      });
    }
    function change() {
      var n = pick(next); if (!n) return;
      next = n % total + 1;
      // three windows take turns; on a phone the middle one is the one you see, so it changes every time
      if (small.matches) { put(wins[1], n); if (turn % 2) { var m = pick((n + 5) % total + 1); if (m) put(wins[turn % 4 === 1 ? 0 : 2], m); } turn++; }
      else put(wins[order[turn++ % order.length]], n);
      if (++changes % (small.matches ? 3 : 4) === 0 && quotes.length) { quote.classList.add('is-out'); setTimeout(function () { qi = (qi + 1) % quotes.length; quote.textContent = quotes[qi]; quote.classList.remove('is-out'); }, 360); }
    }
    if (reduce) btn.hidden = true;
    btn.addEventListener('click', function () { paused = !paused; btn.setAttribute('aria-pressed', paused ? 'true' : 'false'); btn.textContent = paused ? 'Play' : 'Pause'; });
    scenes.push({
      measure: function () { top = pageTop(el); range = Math.max(1, el.offsetHeight - vh); },
      update: function (now, dt) {
        if (sy + vh * 2 > top) load();
        var on = sy > top - vh * 0.5 && sy < top + range + vh * 0.5; if (!on) return;
        if (!paused && now - movedAt > 700) idle += dt / 1700;
        var n = Math.floor(clamp((sy - top) / range) * 13 + idle);
        if (n !== N && now - lastAt > 170) { N = n; lastAt = now; change(); }
      }
    });
  })();

  /* ---------- booking sentence ---------- */
  (function () {
    var f = $('[data-book]'); if (!f) return;
    var boxes = $$('input[type=checkbox]', f), date = $('[data-book-date]', f), words = $('[data-book-show]', f), send = $('[data-book-send]', f), note = $('[data-book-note]', f), first = note.textContent, t = new Date();
    date.min = t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2);
    function update() {
      var v = date.value, nice = '', picked = boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; }), what = picked.length ? list(picked) : 'an appointment';
      if (v) { var p = v.split('-'); nice = new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }); }
      words.textContent = nice || 'a date';
      send.href = wa('Hi Kavita, I want to book ' + what + '.' + (nice ? '\nDate: ' + nice : '\nThe date is not fixed yet.'));
      note.textContent = picked.length || nice ? 'Your message says: I want to book ' + what + (nice ? ' on ' + nice : '') + '.' : first;
    }
    date.addEventListener('click', function () { try { date.showPicker(); } catch (e) {} });
    f.addEventListener('input', update); f.addEventListener('change', update); update();
  })();

  /* ---------- 10. visit: the picture starts on the cloth and tilts up to her eyes ---------- */
  (function () {
    var el = $('[data-close]'); if (!el) return;
    var im = $('[data-close-img]', el), box = im.closest('.visit__pic'), top = 0, h = 1, y = null;
    scenes.push({
      measure: function () { top = pageTop(box); h = box.offsetHeight; },
      update: function (now, dt) {
        if (sy + vh * 1.1 < top) return;
        var p = clamp((sy + vh - top) / (Math.min(h, vh) * 1.0)), t = -(im.offsetHeight - h) * (1 - ease(p));
        y = y === null || reduce ? (reduce ? 0 : t) : near(y, t, dt, 110);
        im.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)';
      }
    });
  })();

  /* ---------- photo, large ---------- */
  (function () {
    var box = $('[data-zoombox]'), im = $('[data-zoom-img]'), cap = $('[data-zoom-cap]'), L = S.looks || [], at = 0, from = null;
    function show(i) { at = (i + L.length) % L.length; im.src = L[at].src; im.alt = L[at].alt; cap.textContent = L[at].cap; }
    function close() { box.hidden = true; if (lenis) lenis.start(); root.style.overflow = ''; if (from) from.focus({ preventScroll: true }); }
    $$('[data-zoom]').forEach(function (b) { b.addEventListener('click', function () { from = b; show(+b.getAttribute('data-zoom')); box.hidden = false; if (lenis) lenis.stop(); root.style.overflow = 'hidden'; $('[data-zoom-x]').focus(); }); });
    $('[data-zoom-x]').addEventListener('click', close);
    $('[data-zoom-p]').addEventListener('click', function () { show(at - 1); }); $('[data-zoom-n]').addEventListener('click', function () { show(at + 1); });
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    d.addEventListener('keydown', function (e) { if (box.hidden) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });
  })();

  /* ---------- header, menu, phone dock ---------- */
  (function () {
    var bar = $('[data-bar]'), hero = $('[data-veil]'), dock = $('[data-dock]'), visit = $('[data-close]'), btn = $('[data-menu-btn]'), menu = $('[data-menu]'), last = 0;
    function set(o) { menu.hidden = !o; btn.setAttribute('aria-expanded', o ? 'true' : 'false'); btn.textContent = o ? 'Close' : 'Menu'; root.style.overflow = o ? 'hidden' : ''; bar.classList.remove('is-away'); paint(); }
    function paint() {
      var y = w.scrollY, past = y > hero.offsetHeight - vh * 0.2;
      bar.classList.toggle('is-solid', past && menu.hidden);
      if (Math.abs(y - last) > 6) { bar.classList.toggle('is-away', past && y > last && menu.hidden); last = y; }
      dock.classList.toggle('is-on', y > hero.offsetHeight - vh * 0.9 && y < pageTop(visit) + visit.offsetHeight - vh * 1.35);
    }
    btn.addEventListener('click', function () { set(menu.hidden); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) set(false); });
    w.addEventListener('scroll', function () { movedAt = performance.now(); paint(); }, { passive: true });
    scenes.push({ measure: paint, update: function () {} });
  })();

  /* ---------- one loop for everything that follows the scroll ---------- */
  function measure() { vw = root.clientWidth; vh = w.innerHeight; scenes.forEach(function (s) { s.measure(); }); if (lenis) lenis.resize(); }
  var prev = performance.now(), t = 0, W0 = 0, H0 = 0;
  function frame(now) {
    var dt = Math.min(70, now - prev); prev = now;
    if (lenis) lenis.raf(now);
    sy = w.scrollY;
    for (var i = 0; i < scenes.length; i++) scenes[i].update(now, dt);
    w.requestAnimationFrame(frame);
  }
  w.addEventListener('resize', function () {
    // phones fire this when the address bar hides: only the width, or a big height change, matters
    if (w.innerWidth === W0 && Math.abs(w.innerHeight - H0) < 130 && small.matches) return;
    W0 = w.innerWidth; H0 = w.innerHeight; clearTimeout(t); t = setTimeout(measure, 120);
  });
  w.addEventListener('load', measure);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(measure);
  W0 = w.innerWidth; H0 = w.innerHeight; measure();
  w.requestAnimationFrame(frame);
  w.__measure = measure;
})();
