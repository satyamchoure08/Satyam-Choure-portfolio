/* =========================================================
   ELENA MARCHETTI — motion engine
   No dependencies. One rAF loop, transform/opacity only.
   ========================================================= */
(function () {
  "use strict";

  var CHAPTERS = [
    { n: "00", file: "index.html",       title: "Prelude",        tag: "The house" },
    { n: "01", file: "editorial.html",   title: "The Editorial",  tag: "Feature" },
    { n: "02", file: "film.html",        title: "The Film",       tag: "Twelve frames" },
    { n: "03", file: "manifesto.html",   title: "The Manifesto",  tag: "Belief" },
    { n: "04", file: "archive.html",     title: "The Archive",    tag: "Twenty years" },
    { n: "05", file: "atelier.html",     title: "The Atelier",    tag: "Brera" },
    { n: "06", file: "academy.html",     title: "The Academy",    tag: "Curriculum" },
    { n: "07", file: "bridal.html",      title: "The Bride",      tag: "A day" },
    { n: "08", file: "portraiture.html", title: "The Portraits",  tag: "Faces" },
    { n: "09", file: "process.html",     title: "The Ritual",     tag: "Nine steps" },
    { n: "10", file: "palette.html",     title: "The Palette",    tag: "Materials" },
    { n: "11", file: "type.html",        title: "The Specimen",   tag: "Typography" },
    { n: "12", file: "motion.html",      title: "The Motion",     tag: "Studies" },
    { n: "13", file: "press.html",       title: "The Press",      tag: "Clippings" },
    { n: "14", file: "journal.html",     title: "The Journal",    tag: "Dispatches" },
    { n: "15", file: "hands.html",       title: "The Hands",      tag: "People" },
    { n: "16", file: "light.html",       title: "The Light",      tag: "Daylight" },
    { n: "17", file: "faq.html",         title: "The Questions",  tag: "Answers" },
    { n: "18", file: "colophon.html",    title: "The Colophon",   tag: "What to keep" },
    { n: "19", file: "contact.html",     title: "The Invitation", tag: "Inquire" }
  ];

  var doc = document;
  var body = doc.body;
  var pageFile = body.getAttribute("data-page") || "index.html";
  var current = 0;
  CHAPTERS.forEach(function (c, i) { if (c.file === pageFile) current = i; });

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------------- chrome: nav, index, rail, footer ---------------- */

  var navNow = doc.querySelector("[data-chapter-now]");
  if (navNow) navNow.textContent = CHAPTERS[current].n + " / " + CHAPTERS[current].title;

  var index = doc.querySelector("[data-index]");
  if (index) {
    var rows = CHAPTERS.map(function (c, i) {
      return '<li><a href="' + c.file + '"' + (i === current ? ' class="is-now" aria-current="page"' : "") + '>' +
        '<small>' + c.n + '</small><b>' + c.title + '</b><i>' + c.tag + '</i></a></li>';
    }).join("");
    index.innerHTML =
      '<div class="index__head"><span>Elena Marchetti — Atelier</span><span>Twenty chapters · Milano</span></div>' +
      '<ol class="index__list">' + rows + '</ol>' +
      '<div class="index__foot"><span>Via Solferino 12, 20121 Milano</span><span>studio@elenamarchetti.com</span><span>Est. 2006</span></div>';
  }

  var rail = doc.querySelector("[data-rail]");
  if (rail) {
    rail.innerHTML = CHAPTERS.map(function (c, i) {
      return '<a href="' + c.file + '" aria-label="' + c.n + ' " title="' + c.title + '"' +
        (i === current ? ' class="is-now"' : "") + '></a>';
    }).join("");
  }

  var foot = doc.querySelector("[data-foot]");
  if (foot) {
    var next = CHAPTERS[(current + 1) % CHAPTERS.length];
    var prev = CHAPTERS[(current - 1 + CHAPTERS.length) % CHAPTERS.length];
    foot.innerHTML =
      '<div class="foot__next">' +
        '<div><p class="eyebrow">Next chapter — ' + next.n + '</p>' +
        '<a href="' + next.file + '"><b>' + next.title + ' <i>→</i></b></a></div>' +
        '<a class="go" href="' + prev.file + '">← Previous · ' + prev.title + '</a>' +
      '</div>' +
      '<div class="foot__cols">' +
        '<div><h4>Chapters</h4><a href="editorial.html">Editorial</a><a href="film.html">Film</a><a href="atelier.html">Atelier</a><a href="academy.html">Academy</a></div>' +
        '<div><h4>Practice</h4><a href="bridal.html">Bridal</a><a href="portraiture.html">Portraits</a><a href="process.html">The ritual</a><a href="palette.html">Palette</a></div>' +
        '<div><h4>House</h4><a href="archive.html">Archive</a><a href="hands.html">Hands</a><a href="press.html">Press</a><a href="journal.html">Journal</a></div>' +
        '<div><h4>Studio</h4><a href="contact.html">Inquire</a><a href="faq.html">Questions</a><a href="colophon.html">Colophon</a><a href="index.html">All chapters</a></div>' +
      '</div>' +
      '<div class="foot__signature" aria-hidden="true">Elena Marchetti</div>' +
      '<div class="foot__base"><span>© 2026 Elena Marchetti Atelier</span><span>Via Solferino 12, Milano</span><a href="contact.html">studio@elenamarchetti.com</a><a href="index.html">Index ↑</a></div>';
  }

  /* progress bar */
  var bar = doc.createElement("div");
  bar.className = "progress";
  bar.innerHTML = "<i></i>";
  body.appendChild(bar);
  var barFill = bar.firstChild;

  /* grain */
  var grain = doc.createElement("div");
  grain.className = "grain";
  grain.setAttribute("aria-hidden", "true");
  body.appendChild(grain);

  /* cursor */
  var cursor = null;
  if (fine) {
    cursor = doc.createElement("div");
    cursor.className = "cursor";
    cursor.innerHTML = "<span></span>";
    body.appendChild(cursor);
    var cur = { x: window.innerWidth / 2, y: window.innerHeight / 2, tx: 0, ty: 0 };
    doc.addEventListener("mousemove", function (e) {
      cur.tx = e.clientX; cur.ty = e.clientY;
      if (!cursor.classList.contains("is-live")) {
        cursor.classList.add("is-live");
        cur.x = e.clientX; cur.y = e.clientY;
      }
      dirty = true;
    }, { passive: true });
    doc.addEventListener("mouseover", function (e) {
      var t = e.target.closest("a, button, .peek-target");
      cursor.classList.toggle("is-big", !!t);
    });
  }

  var head = doc.querySelector("[data-nav]");
  var indexEl = doc.querySelector("[data-index]");
  var btn = doc.querySelector("[data-index-open]");

  function setIndex(open) {
    if (!indexEl) return;
    indexEl.classList.toggle("is-open", open);
    body.classList.toggle("index-open", open);
    if (btn) btn.setAttribute("aria-expanded", String(open));
    indexEl.setAttribute("aria-hidden", String(!open));
    if (open) {
      var first = indexEl.querySelector("a");
      if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 500);
    } else if (btn) {
      btn.focus({ preventScroll: true });
    }
  }
  if (btn && indexEl) {
    btn.addEventListener("click", function () { setIndex(!indexEl.classList.contains("is-open")); });
    indexEl.addEventListener("click", function (e) { if (e.target.closest("a")) setIndex(false); });
    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && indexEl.classList.contains("is-open")) setIndex(false);
    });
  }

  /* ---------------- split text ---------------- */

  function splitWords(el) {
    if (el.dataset.splitDone) return [];
    var nodes = Array.prototype.slice.call(el.childNodes);
    var words = [];
    var frag = doc.createDocumentFragment();
    function pushWord(text) {
      var w = doc.createElement("span");
      w.className = "word";
      w.textContent = text;
      frag.appendChild(w);
      words.push(w);
    }
    nodes.forEach(function (node) {
      if (node.nodeType === 3) {
        var parts = node.textContent.split(/(\s+)/);
        parts.forEach(function (p) {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(doc.createTextNode(p)); return; }
          pushWord(p);
        });
      } else if (node.nodeType === 1) {
        if (node.tagName === "BR") { frag.appendChild(doc.createElement("br")); return; }
        var inner = node.textContent;
        inner.split(/(\s+)/).forEach(function (p) {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(doc.createTextNode(p)); return; }
          var clone = node.cloneNode(false);
          clone.textContent = p;
          var w = doc.createElement("span");
          w.className = "word";
          w.appendChild(clone);
          frag.appendChild(w);
          words.push(w);
        });
      }
    });
    el.innerHTML = "";
    el.appendChild(frag);
    el.dataset.splitDone = "1";
    el.classList.add("splitted");
    return words;
  }

  var scrubEls = [];
  doc.querySelectorAll("[data-words]").forEach(function (el) {
    var words = splitWords(el);
    words.forEach(function (w) { w.style.opacity = "0.16"; });
    scrubEls.push({ el: el, words: words, count: -1 });
  });

  /* per-line reveal for headlines */
  doc.querySelectorAll("[data-lines]").forEach(function (el) {
    splitWords(el);
    el.querySelectorAll(".word").forEach(function (w, i) {
      w.style.opacity = "0";
      w.style.transform = "translateY(0.42em)";
      w.style.transition = "opacity .9s cubic-bezier(.22,1,.36,1) " + (0.045 * i) + "s, transform 1.1s cubic-bezier(.22,1,.36,1) " + (0.045 * i) + "s";
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        el.querySelectorAll(".word").forEach(function (w) { w.style.opacity = "1"; w.style.transform = "none"; });
        io.disconnect();
      });
    }, { threshold: 0.2 });
    io.observe(el);
  });

  /* ---------------- reveal observer ---------------- */

  var revealables = doc.querySelectorAll("[data-reveal], [data-stagger], .mask");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
        if (entry.target.hasAttribute("data-count")) countUp(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add("is-in"); });
    doc.querySelectorAll("[data-count]").forEach(countUp);
  }

  function countUp(el) {
    if (el.dataset.counted) return;
    el.dataset.counted = "1";
    var target = parseFloat(el.getAttribute("data-count")) || 0;
    var suffix = el.getAttribute("data-suffix") || "";
    var start = performance.now();
    var dur = 1400;
    function step(now) {
      var p = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------------- marquees ---------------- */

  doc.querySelectorAll("[data-marquee]").forEach(function (track) {
    var html = track.innerHTML;
    track.innerHTML = html + html;
  });

  /* ---------------- horizontal scroll ---------------- */

  var hscrolls = [];
  function layoutHscrolls() {
    hscrolls = [];
    var vh = window.innerHeight;
    doc.querySelectorAll("[data-hscroll]").forEach(function (section) {
      var track = section.querySelector(".hscroll__track");
      if (!track) return;
      track.style.transform = "translate3d(0,0,0)";
      var distance = Math.max(track.scrollWidth - window.innerWidth, 0);
      section.style.height = (vh + distance) + "px";
      hscrolls.push({ section: section, track: track, distance: distance, vh: vh });
    });
  }

  /* ---------------- accordions ---------------- */

  doc.querySelectorAll("[data-accordion]").forEach(function (group) {
    var single = group.getAttribute("data-accordion") === "single";
    var items = Array.prototype.slice.call(group.children);
    items.forEach(function (item) {
      var trigger = item.querySelector("button");
      if (!trigger) return;
      trigger.addEventListener("click", function () {
        var open = !item.classList.contains("is-open");
        if (single) items.forEach(function (o) {
          o.classList.remove("is-open");
          var b = o.querySelector("button");
          if (b) b.setAttribute("aria-expanded", "false");
        });
        item.classList.toggle("is-open", open);
        trigger.setAttribute("aria-expanded", String(open));
      });
    });
  });

  /* ---------------- hover peeks ---------------- */

  var peek = null;
  var peekTargets = doc.querySelectorAll("[data-peek]");
  if (fine && peekTargets.length) {
    peek = doc.createElement("div");
    peek.className = "peek";
    peek.setAttribute("aria-hidden", "true");
    peek.innerHTML = "<img alt=''>";
    body.appendChild(peek);
    var peekImg = peek.querySelector("img");
    var px = 0, py = 0, pxT = 0, pyT = 0, peekOn = false;

    peekTargets.forEach(function (row) {
      row.addEventListener("mouseenter", function () {
        peekImg.src = row.getAttribute("data-peek");
        peek.classList.add("is-on");
        peekOn = true;
        dirty = true;
      });
      row.addEventListener("mouseleave", function () {
        peek.classList.remove("is-on");
        peekOn = false;
      });
    });
    doc.addEventListener("mousemove", function (e) {
      pxT = e.clientX + 150;
      pyT = e.clientY;
      if (!peekOn) { px = pxT; py = pyT; }
      dirty = true;
    }, { passive: true });

    window.__peekTick = function () {
      if (!peekOn) return;
      px += (pxT - px) * 0.12;
      py += (pyT - py) * 0.12;
      peek.style.left = px + "px";
      peek.style.top = py + "px";
    };
  }

  /* ---------------- inquiry form ---------------- */

  var form = doc.querySelector("[data-inquiry]");
  if (form) {
    var note = doc.querySelector("[data-form-note]");
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var data = new FormData(form);
      var name = String(data.get("name") || "").trim();
      var email = String(data.get("email") || "").trim();
      var interest = String(data.get("interest") || "").trim();
      var message = String(data.get("message") || "").trim();
      if (!name || !email || !message) {
        if (note) { note.textContent = "A name, an email and a few words — then the note is ready."; note.classList.add("is-error"); }
        return;
      }
      if (note) { note.textContent = "This opens your mail application with the note ready to send."; note.classList.remove("is-error"); }
      var subject = "Inquiry — " + interest;
      var bodyText = "Name: " + name + "\nEmail: " + email + "\nSubject: " + interest + "\n\n" + message;
      window.location.href = "mailto:studio@elenamarchetti.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(bodyText);
    });
  }

  /* prefill course from ?course= or data-course links */
  var interest = doc.getElementById("interest");
  if (interest) {
    var course = new URLSearchParams(window.location.search).get("course");
    doc.querySelectorAll("[data-course]").forEach(function (link) {
      link.addEventListener("click", function () {
        var v = link.getAttribute("data-course");
        Array.prototype.forEach.call(interest.options, function (o) {
          if (o.value === v || o.text === v) interest.value = o.value;
        });
      });
    });
    if (course) {
      Array.prototype.forEach.call(interest.options, function (o) {
        if (o.value.toLowerCase() === course.toLowerCase() || o.text.toLowerCase() === course.toLowerCase()) interest.value = o.value;
      });
    }
  }

  /* ---------------- page transition ---------------- */

  doc.addEventListener("click", function (e) {
    var link = e.target.closest("a");
    if (!link) return;
    var href = link.getAttribute("href");
    if (!href || href.charAt(0) === "#" || link.target === "_blank" || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!/\.html(\?.*)?$/.test(href)) return;
    if (href === pageFile) { e.preventDefault(); return; }
    e.preventDefault();
    body.classList.add("is-leaving");
    setTimeout(function () { window.location.href = href; }, 380);
  });
  window.addEventListener("pageshow", function () { body.classList.remove("is-leaving"); });

  /* ---------------- the loop ---------------- */

  var dirty = true;
  var lastScroll = -1;
  var lastWidth = window.innerWidth;

  function clamp(v, a, b) { return Math.min(Math.max(v, a), b); }

  function render() {
    var vh = window.innerHeight;
    var y = window.scrollY;

    if (head) head.classList.toggle("is-solid", y > 24);

    var max = doc.documentElement.scrollHeight - vh;
    if (barFill) barFill.style.transform = "scaleX(" + clamp(max > 0 ? y / max : 0, 0, 1) + ")";

    /* parallax */
    if (!reduce) {
      doc.querySelectorAll("[data-speed]").forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var speed = parseFloat(el.getAttribute("data-speed")) || 0.1;
        var p = (r.top + r.height / 2 - vh / 2) / vh;
        el.style.setProperty("--py", (-p * speed * 100).toFixed(2) + "px");
      });
    }

    /* horizontal sections */
    hscrolls.forEach(function (h) {
      var r = h.section.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) return;
      var p = clamp(-r.top / Math.max(h.section.offsetHeight - vh, 1), 0, 1);
      h.track.style.transform = "translate3d(" + (-p * h.distance).toFixed(2) + "px,0,0)";
    });

    /* word scrub */
    scrubEls.forEach(function (s) {
      var r = s.el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var p = clamp((vh * 0.88 - r.top) / (r.height + vh * 0.42), 0, 1);
      var count = Math.round(p * s.words.length);
      if (count !== s.count) {
        var from = Math.min(count, s.count === -1 ? 0 : s.count);
        var to = Math.max(count, s.count === -1 ? 0 : s.count);
        for (var i = from; i < to; i++) {
          if (s.words[i]) s.words[i].classList.toggle("on", i < count);
        }
        s.count = count;
      }
    });

    /* peek + cursor */
    if (window.__peekTick) window.__peekTick();
    if (cursor) {
      cur.x += (cur.tx - cur.x) * 0.16;
      cur.y += (cur.ty - cur.y) * 0.16;
      cursor.style.transform = "translate3d(" + cur.x + "px," + cur.y + "px,0)";
    }
  }

  function loop() {
    if (dirty) { dirty = false; render(); }
    requestAnimationFrame(loop);
  }

  window.addEventListener("scroll", function () { dirty = true; }, { passive: true });
  window.addEventListener("mousemove", function () { dirty = true; }, { passive: true });

  function onResize() {
    if (window.innerWidth !== lastWidth) {
      lastWidth = window.innerWidth;
      layoutHscrolls();
    }
    dirty = true;
  }
  window.addEventListener("resize", onResize);

  layoutHscrolls();
  window.addEventListener("load", layoutHscrolls);
  render();
  requestAnimationFrame(loop);

  requestAnimationFrame(function () {
    body.classList.add("is-loaded");
  });
})();
