/* Elena Marchetti — quiet motion */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var head = document.querySelector("[data-head]");
  var hero = document.querySelector(".hero");

  /* Header: transparent over the portrait, solid once the page has moved past it. */
  var solidAt = 0;
  function measureHero() {
    solidAt = hero ? Math.max(hero.offsetHeight - 140, 120) : 120;
  }
  function onScrollHead() {
    if (!head) return;
    head.classList.toggle("is-solid", window.scrollY > solidAt);
  }
  measureHero();
  onScrollHead();
  window.addEventListener("resize", function () {
    measureHero();
    onScrollHead();
  });
  window.addEventListener("scroll", onScrollHead, { passive: true });

  /* Mobile sheet */
  var toggle = document.querySelector("[data-menu-toggle]");
  var menu = document.querySelector("[data-menu]");
  if (toggle && menu) {
    var setMenu = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      menu.classList.toggle("is-open", open);
      document.body.classList.toggle("menu-open", open);
      toggle.querySelector(".head__toggle-label").textContent = open ? "Close" : "Menu";
    };
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { setMenu(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("is-open")) setMenu(false);
    });
  }

  /* Reveals */
  var revealables = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* Studio parallax */
  if (!reduceMotion) {
    var parallax = Array.prototype.slice.call(document.querySelectorAll("[data-parallax]"));
    var ticking = false;
    var frame = function () {
      ticking = false;
      var vh = window.innerHeight;
      parallax.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > vh + 120) return;
        var progress = (rect.top + rect.height / 2 - vh / 2) / vh;
        el.style.setProperty("--shift", (progress * -34).toFixed(1) + "px");
      });
    };
    var request = function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(frame);
    };
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    frame();
  }

  /* Course accordion */
  var courses = Array.prototype.slice.call(document.querySelectorAll(".course"));
  courses.forEach(function (course) {
    var row = course.querySelector(".course__row");
    if (!row) return;
    row.addEventListener("click", function () {
      var willOpen = !course.classList.contains("is-open");
      courses.forEach(function (other) {
        other.classList.remove("is-open");
        var b = other.querySelector(".course__row");
        if (b) b.setAttribute("aria-expanded", "false");
      });
      course.classList.toggle("is-open", willOpen);
      row.setAttribute("aria-expanded", String(willOpen));
    });
  });

  /* Course links prefill the inquiry */
  document.querySelectorAll("[data-course]").forEach(function (link) {
    link.addEventListener("click", function () {
      var select = document.getElementById("interest");
      if (!select) return;
      var value = link.getAttribute("data-course");
      Array.prototype.forEach.call(select.options, function (option) {
        if (option.value === value || option.text === value) select.value = option.value;
      });
    });
  });

  /* Inquiry: compose a mailto rather than posting anywhere */
  var form = document.querySelector("[data-inquiry]");
  if (form) {
    var note = document.querySelector("[data-form-note]");
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var data = new FormData(form);
      var name = String(data.get("name") || "").trim();
      var email = String(data.get("email") || "").trim();
      var interest = String(data.get("interest") || "").trim();
      var message = String(data.get("message") || "").trim();

      if (!name || !email || !message) {
        if (note) {
          note.textContent = "A name, an email and a few words — then the note is ready.";
          note.classList.add("is-error");
        }
        return;
      }

      if (note) {
        note.textContent = "This opens your mail application with the note ready to send.";
        note.classList.remove("is-error");
      }

      var subject = "Inquiry — " + interest;
      var body = "Name: " + name + "\nEmail: " + email + "\nSubject: " + interest + "\n\n" + message;
      window.location.href = "mailto:studio@elenamarchetti.com"
        + "?subject=" + encodeURIComponent(subject)
        + "&body=" + encodeURIComponent(body);
    });
  }
})();
