// The light design: arrivals, the scroll story, the photo viewer and the planner. No libraries.
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wide = matchMedia("(min-width: 900px)");
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const smooth = (t) => t * t * (3 - 2 * t);
  const WA = document.body.dataset.wa || "", NAME = document.body.dataset.name;
  const waLink = (text) => "https://wa.me/" + WA + "?text=" + encodeURIComponent(text);
  let menuOpen = false, dockHold = false;

  // ---------- arrivals: each thing comes in once, when it is first seen ----------
  $$("[data-stagger]").forEach((g) => Array.from(g.children).forEach((c, i) => c.style.setProperty("--i", i)));
  const seen = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    seen.unobserve(e.target);
    e.target.dispatchEvent(new CustomEvent("arrive"));
  }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  $$("[data-r]").forEach((el) => seen.observe(el));

  // numbers count up as they arrive
  $$("[data-count]").forEach((el) => {
    if (reduce) return;
    const to = +el.dataset.count, dec = +(el.dataset.dec || 0), host = el.closest("[data-r]") || el;
    const show = (v) => { el.textContent = dec ? v.toFixed(dec) : Math.round(v).toLocaleString("en-IN"); };
    host.addEventListener("arrive", () => {
      const delay = (parseFloat(getComputedStyle(host).getPropertyValue("--i")) || 0) * 70, t0 = performance.now(), dur = 1400;
      show(0);
      const tick = (now) => {
        const t = clamp((now - t0 - delay) / dur);
        show(to * ease(t));
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { once: true });
  });

  // ---------- the scroll story: one photo slides in like a door for each step ----------
  const story = $("#story");
  const shots = $$(".story__ph"), steps = $$(".story__steps li"), bars = $$(".story__bar i"), roll = $(".story__roll");
  const N = steps.length;
  let stepNow = -1;
  function paint(x) {   // x runs from 0 to N: the whole part is the step, the rest is how far through it
    let rolled = 0;
    for (let k = 1; k < N; k++) {
      const t = smooth(clamp((x - (k - 0.42)) / 0.42));   // step k arrives during the last part of step k-1
      rolled += t;
      const ph = shots[k];
      if (ph) { ph.style.setProperty("--c", ((1 - t) * 100).toFixed(2) + "%"); ph.style.setProperty("--x", ((1 - t) * 46).toFixed(1) + "px"); }
    }
    if (roll) roll.style.setProperty("--n", rolled.toFixed(3));
    const idx = Math.min(N - 1, Math.floor(x + 0.2));
    if (idx !== stepNow) {
      stepNow = idx;
      steps.forEach((li, i) => { li.classList.toggle("is-on", i === idx); li.classList.toggle("is-past", i < idx); });
    }
    bars.forEach((b, i) => b.style.setProperty("--f", clamp(x - i).toFixed(3)));
  }
  const shortScreen = matchMedia("(max-height: 520px) and (max-width: 899px)");   // a phone held sideways: no holding, plain list
  function storyFrame(vh) {
    if (!story || !N) return;
    if (reduce || shortScreen.matches) return paint(N);
    const r = story.getBoundingClientRect();
    if (r.bottom < -80 || r.top > vh + 80) return;
    paint(clamp(-r.top / (r.height - vh)) * N * 1.05);   // the last step is complete a little before the screen lets go
  }

  // ---------- one scroll handler for everything ----------
  const hd = $("#hd"), dock = $("#dock"), drifts = $$("[data-drift]"), grow = $("[data-grow]");
  let lastY = scrollY, ticking = false;
  function frame() {
    ticking = false;
    const y = scrollY, vh = innerHeight;
    if (hd) {
      hd.classList.toggle("top--solid", y > 20);
      if (!menuOpen) {
        if (y > lastY + 6 && y > 260) hd.classList.add("top--hide");
        else if (y < lastY - 6 || y < 260) hd.classList.remove("top--hide");
      }
    }
    lastY = y;
    // the main photo starts a little small and grows to its full width as the page begins to scroll
    if (grow && !reduce) grow.style.setProperty("--s", wide.matches ? (0.93 + 0.07 * smooth(clamp(y / (vh * 0.4)))).toFixed(4) : "1");
    if (!reduce) drifts.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      el.style.setProperty("--dy", (((r.top + r.height / 2 - vh / 2) / vh) * -(+el.dataset.drift)).toFixed(1) + "px");
    });
    storyFrame(vh);
    if (dock) {
      let on = y > vh * 0.75 && !dockHold;
      if (on && story) { const r = story.getBoundingClientRect(); if (r.top < vh * 0.45 && r.bottom > vh * 0.55) on = false; }
      dock.classList.toggle("dock--on", on);
    }
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  addEventListener("load", onScroll);

  // the phone dock steps aside where a section has its own send or call buttons
  const holding = new Set();
  const holdIO = new IntersectionObserver((es) => {
    es.forEach((e) => (e.isIntersecting ? holding.add(e.target) : holding.delete(e.target)));
    dockHold = holding.size > 0;
    onScroll();
  }, { threshold: 0.25 });
  ["#brief", ".reach"].forEach((s) => { const el = $(s); if (el) holdIO.observe(el); });

  // ---------- phone menu: a small card, the page stays visible behind it ----------
  const mb = $(".top__menu"), menu = $("#menu");
  const setMenu = (on) => { menuOpen = on; menu.hidden = !on; mb.setAttribute("aria-expanded", String(on)); };
  if (mb && menu) {
    mb.addEventListener("click", (e) => { e.stopPropagation(); setMenu(!menuOpen); });
    document.addEventListener("click", (e) => { if (menuOpen && (!menu.contains(e.target) || e.target.closest("a"))) setMenu(false); });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && menuOpen) { setMenu(false); mb.focus(); } });
  }

  // ---------- photo viewer ----------
  const lb = $("#lb");
  if (lb) {
    const im = $("img", lb), cap = $("figcaption b", lb), ask = $("figcaption a", lb);
    let set = [], at = 0, opener = null;
    const show = (i) => {
      at = (i + set.length) % set.length;
      const it = set[at];
      im.style.animation = "none"; void im.offsetWidth; im.style.animation = "";
      im.src = it.src; im.alt = it.title; cap.textContent = it.title;
      ask.href = waLink(`Hi ${NAME}, I liked this design on your website: "${it.title}". Please share the details for my home.`);
    };
    const close = () => { lb.hidden = true; document.documentElement.style.overflow = ""; if (opener) opener.focus(); };
    document.addEventListener("click", (e) => {
      const z = e.target.closest("[data-zoom]");
      if (z) {
        const all = $$("[data-zoom]", z.closest("[data-set]"));   // every photo of this chapter
        set = all.map((c) => { const g = $("img", c); return { src: g.getAttribute("src"), title: g.alt }; });   // the large file, never the phone-size one
        opener = z; lb.hidden = false; document.documentElement.style.overflow = "hidden";
        show(all.indexOf(z)); $(".lb__x", lb).focus();
        return;
      }
      const c = e.target.closest("[data-lb]");
      if (c) return void (c.dataset.lb === "close" ? close() : show(at + +c.dataset.lb));
      if (e.target === lb) close();
    });
    addEventListener("keydown", (e) => {
      if (lb.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") show(at + 1);
      if (e.key === "ArrowLeft") show(at - 1);
    });
    let tx = null;
    lb.addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", (e) => {
      if (tx === null) return;
      const dx = e.changedTouches[0].clientX - tx; tx = null;
      if (Math.abs(dx) > 44) show(at + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  // ---------- planner: four taps, then WhatsApp opens with the message written ----------
  const send = $("#send");
  if (send) {
    const state = { layout: "", finish: "", extras: [], name: "", area: "" };
    const out = (k, text) => {
      const el = $(`[data-out="${k}"]`);
      if (!el) return;
      const v = text || el.dataset.empty;
      if (el.textContent === v) return;
      el.textContent = v;
      el.classList.toggle("is-set", !!text);
      el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop");
    };
    const lab = (k) => $(`[data-out="${k}"]`).previousElementSibling.textContent;
    const sync = () => {
      out("layout", state.layout);
      out("finish", state.finish);
      out("extras", state.extras.join(", "));
      out("area", [state.name, state.area].filter(Boolean).join(", "));
      const L = [send.dataset.hi];
      if (state.layout) L.push(lab("layout") + ": " + state.layout);
      if (state.finish) L.push(lab("finish") + ": " + state.finish);
      if (state.extras.length) L.push(lab("extras") + ": " + state.extras.join(", "));
      if (state.area) L.push("Area: " + state.area);
      if (state.name) L.push("Name: " + state.name);
      L.push(send.dataset.end);
      send.href = waLink(L.join("\n"));
    };
    $$(".q[data-q]").forEach((q) => {
      const key = q.dataset.q, multi = q.hasAttribute("data-multi");
      $$(".opt", q).forEach((b) => b.addEventListener("click", () => {
        const was = b.getAttribute("aria-pressed") === "true";
        if (multi) {
          b.setAttribute("aria-pressed", String(!was));
          state[key] = $$('.opt[aria-pressed="true"]', q).map((x) => x.dataset.v);
        } else {
          $$(".opt", q).forEach((x) => x.setAttribute("aria-pressed", "false"));
          if (!was) b.setAttribute("aria-pressed", "true");
          state[key] = was ? "" : b.dataset.v;
        }
        sync();
      }));
    });
    $$(".field").forEach((f) => f.addEventListener("input", () => { state[f.name] = f.value.trim().slice(0, 80); sync(); }));
    sync();
  }

  paint(reduce ? N : 0);
  requestAnimationFrame(() => requestAnimationFrame(frame));   // after the first paint, so the opening arrivals are seen moving
})();
