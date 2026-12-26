// Majestic Modular Kitchen: arrivals, the scroll story, the range rails and the kitchen planner. No libraries.
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const WA = document.body.dataset.wa, NAME = document.body.dataset.name;
  const waLink = (text) => "https://wa.me/" + WA + "?text=" + encodeURIComponent(text);
  let menuOpen = false, dockHold = false;

  // ---------- arrivals: each thing comes in once, when it is first seen ----------
  $$("[data-stagger]").forEach((g) => Array.from(g.children).forEach((c, i) => c.style.setProperty("--i", i)));
  const seen = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    seen.unobserve(e.target);
    e.target.dispatchEvent(new CustomEvent("arrive"));
  }), { threshold: 0.14, rootMargin: "0px 0px -7% 0px" });
  $$('[data-r]:not([data-r="wipe"])').forEach((el) => seen.observe(el));
  // photo wipes start clipped to nothing, and a fully clipped element never reports as seen: they are checked by position instead
  let wipes = $$('[data-r="wipe"]');

  // numbers count up as they arrive
  $$("[data-count]").forEach((el) => {
    if (reduce) return;
    const to = +el.dataset.count, dec = +(el.dataset.dec || 0), host = el.closest("[data-r]") || el;
    const show = (v) => { el.textContent = dec ? v.toFixed(dec) : Math.round(v).toLocaleString("en-IN"); };
    host.addEventListener("arrive", () => {
      const delay = (parseFloat(getComputedStyle(host).getPropertyValue("--i")) || 0) * 80, t0 = performance.now(), dur = 1500;
      show(0);
      const tick = (now) => {
        const t = clamp((now - t0 - delay) / dur);
        show(to * ease(t));
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { once: true });
  });

  // ---------- the kitchen that builds itself ----------
  const story = $("#story");
  const parts = $$(".kit [data-k]").map((el) => ({ el, k: el.dataset.k, a: +el.dataset.a, b: +el.dataset.b, e: el.dataset.e === "1", min: +(el.dataset.min || 0), last: -1 }));
  const steps = $$(".story__steps li"), dots = $$(".story__dots i");
  let stepNow = -1;
  function paint(p, e) {
    for (const o of parts) {
      const t = ease(clamp(((o.e ? e : p) - o.a) / (o.b - o.a)));
      if (Math.abs(t - o.last) < 0.002) continue;
      o.last = t;
      const s = o.el.style;
      if (o.k === "draw") s.strokeDashoffset = (1 - t).toFixed(4);
      else if (o.k === "rise") { s.opacity = t; s.transform = `translate(0px, ${((1 - t) * 44).toFixed(1)}px)`; }
      else if (o.k === "drop") { s.opacity = t; s.transform = `translate(0px, ${((t - 1) * 44).toFixed(1)}px)`; }
      else if (o.k === "slide") { s.opacity = t; s.transform = `translate(${((1 - t) * 44).toFixed(1)}px, 0px)`; }
      else if (o.k === "pop") { s.opacity = t; s.transform = `scale(${(0.55 + 0.45 * t).toFixed(3)})`; }
      else if (o.k === "grow") s.transform = `scaleX(${t.toFixed(4)})`;
      else if (o.k === "fade") s.opacity = t;
      else if (o.k === "out") s.opacity = 1 - t * (1 - o.min);
    }
    if (!steps.length) return;
    const idx = Math.min(steps.length - 1, Math.floor(p * steps.length));
    if (idx !== stepNow) {
      stepNow = idx;
      steps.forEach((li, i) => { li.classList.toggle("is-on", i === idx); li.classList.toggle("is-past", i < idx); });
    }
    dots.forEach((d, i) => d.style.setProperty("--f", clamp(p * steps.length - i).toFixed(3)));
  }
  const shortScreen = matchMedia("(max-height: 520px) and (max-width: 959px)");   // a phone held sideways: no pin, finished drawing
  function storyFrame(vh) {
    if (!story || reduce) return;
    if (shortScreen.matches) return paint(1.06, 1);
    const r = story.getBoundingClientRect();
    if (r.bottom < -80 || r.top > vh + 80) return;
    paint(clamp(-r.top / (r.height - vh)) * 1.06, clamp((vh - r.top) / vh));   // finishes a little before the pin lets go
  }

  // ---------- one scroll handler for everything ----------
  const hd = $("#hd"), bar = $(".bar i"), dock = $("#dock"), drifts = $$("[data-drift]"), slides = $$("[data-slide]");
  let lastY = scrollY, ticking = false;
  function frame() {
    ticking = false;
    const y = scrollY, vh = innerHeight, max = document.documentElement.scrollHeight - vh;
    if (bar) bar.style.setProperty("--s", clamp(y / Math.max(1, max)).toFixed(4));
    if (hd) {
      hd.classList.toggle("hd--solid", y > 20);
      if (!menuOpen) {
        if (y > lastY + 6 && y > 260) hd.classList.add("hd--hide");
        else if (y < lastY - 6 || y < 260) hd.classList.remove("hd--hide");
      }
    }
    lastY = y;
    if (wipes.length) wipes = wipes.filter((el) => {
      const r = el.getBoundingClientRect();
      if (r.top > vh * 0.9 || r.bottom < 0) return true;
      el.classList.add("in");
      return false;
    });
    if (!reduce) drifts.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      el.style.setProperty("--dy", (((r.top + r.height / 2 - vh / 2) / vh) * -(+el.dataset.drift)).toFixed(1) + "px");
    });
    // a line of names that moves sideways as the page scrolls past it: far on a phone (the line is wider than the screen), a little on a desktop
    if (!reduce) slides.forEach((el) => {
      const box = el.parentElement, r = box.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const t = clamp((vh - r.top) / (vh + r.height));
      const cs = getComputedStyle(box), room = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const extra = el.scrollWidth - room;
      el.style.setProperty("--x", (extra > 0 ? 20 - t * (extra + 40) : (0.5 - t) * 70).toFixed(1) + "px");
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
  const mb = $(".hd__menu"), menu = $("#menu");
  const setMenu = (on) => { menuOpen = on; menu.hidden = !on; mb.setAttribute("aria-expanded", String(on)); };
  if (mb && menu) {
    mb.addEventListener("click", (e) => { e.stopPropagation(); setMenu(!menuOpen); });
    document.addEventListener("click", (e) => { if (menuOpen && (!menu.contains(e.target) || e.target.closest("a"))) setMenu(false); });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && menuOpen) { setMenu(false); mb.focus(); } });
  }

  // ---------- range: tabs and sideways rails ----------
  const tabs = $$('.tabs [role="tab"]'), ink = $(".tabs__ink");
  const moveInk = () => {
    const t = tabs.find((b) => b.getAttribute("aria-selected") === "true");
    if (t && ink) { ink.style.width = t.offsetWidth + "px"; ink.style.transform = `translateX(${t.offsetLeft}px)`; }
  };
  const updateNav = (rail) => {
    const nav = rail.parentElement.querySelector(".rail__nav");
    if (!nav) return;
    nav.children[0].disabled = rail.scrollLeft < 8;
    nav.children[1].disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 8;
  };
  const pick = (b) => {
    if (b.getAttribute("aria-selected") === "true") return;
    tabs.forEach((x) => { x.setAttribute("aria-selected", String(x === b)); x.tabIndex = x === b ? 0 : -1; });
    moveInk();
    const bar = b.parentElement;
    bar.scrollTo({ left: b.offsetLeft - (bar.clientWidth - b.offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" });
    $$(".panel").forEach((p) => {
      const on = p.dataset.panel === b.dataset.tab;
      p.hidden = !on;
      p.classList.remove("panel--in");
      if (on) { void p.offsetWidth; p.classList.add("panel--in"); }
    });
  };
  tabs.forEach((b, i) => {
    b.tabIndex = i ? -1 : 0;
    b.addEventListener("click", () => pick(b));
    b.addEventListener("keydown", (e) => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      const n = tabs[(i + d + tabs.length) % tabs.length];
      n.focus(); pick(n);
    });
  });
  addEventListener("resize", moveInk);
  addEventListener("load", moveInk);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveInk);
  moveInk();

  const panelIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("panel--in"); panelIO.unobserve(e.target); }
  }), { threshold: 0.18 });
  $$(".panel").forEach((p) => panelIO.observe(p));

  $$(".rail").forEach((rail) => {
    rail.addEventListener("scroll", () => updateNav(rail), { passive: true });
    rail.addEventListener("dragstart", (e) => e.preventDefault());
    updateNav(rail);
    let down = false, sx = 0, sl = 0, moved = 0;   // drag with a mouse; touch uses the native swipe
    rail.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" || e.button !== 0) return; down = true; sx = e.clientX; sl = rail.scrollLeft; moved = 0; });
    addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - sx;
      moved = Math.max(moved, Math.abs(dx));
      if (moved > 6) { rail.classList.add("is-drag"); rail.scrollLeft = sl - dx; }
    });
    addEventListener("pointerup", () => {
      if (!down) return;
      down = false;
      rail.dataset.dragged = moved > 6 ? "1" : "";
      setTimeout(() => rail.classList.remove("is-drag"), 0);
    });
  });
  $$("[data-rail]").forEach((b) => b.addEventListener("click", () => {
    const rail = b.closest(".panel").querySelector(".rail"), card = rail.querySelector(".card");
    rail.scrollBy({ left: Math.max(card.offsetWidth + 14, rail.clientWidth * 0.7) * +b.dataset.rail, behavior: reduce ? "auto" : "smooth" });
  }));

  // "Show all": the rest of the photos open below as a second mosaic (no endless list)
  $$("[data-more]").forEach((b) => b.addEventListener("click", () => {
    const more = b.closest(".panel").querySelector(".mosaic--more");
    if (!more) return;
    more.hidden = false; void more.offsetWidth; more.classList.add("is-in");
    b.hidden = true;
    onScroll();
  }));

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
        set = all.map((c) => { const g = $("img", c); return { src: g.currentSrc || g.src, title: g.alt }; });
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
    const sync = () => {
      out("layout", state.layout);
      out("finish", state.finish);
      out("extras", state.extras.join(", "));
      out("area", [state.name, state.area].filter(Boolean).join(", "));
      const L = [`Hi ${NAME}, I want to plan a modular kitchen.`];
      if (state.layout) L.push("Layout: " + state.layout);
      if (state.finish) L.push("Finish: " + state.finish);
      if (state.extras.length) L.push("Also need: " + state.extras.join(", "));
      if (state.area) L.push("Area: " + state.area);
      if (state.name) L.push("Name: " + state.name);
      L.push("Please book my free site visit.");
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

  // ---------- the name at the bottom: one line when it fits at a readable size, otherwise word by word ----------
  const mark = $(".ftmark");
  if (mark) {
    const fit = () => {
      mark.classList.remove("one"); mark.style.fontSize = "";
      const cap = parseFloat(getComputedStyle(mark).fontSize);           // the size the CSS asks for on this screen
      const cs = getComputedStyle(mark.parentNode), avail = mark.parentNode.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      mark.classList.add("one"); mark.style.fontSize = "100px";
      const w = Array.from(mark.children).reduce((t, el) => t + el.getBoundingClientRect().width, 0) + (mark.children.length - 1) * 25;
      const size = Math.min(cap, Math.floor(avail / w * 100 * 0.98));
      if (size >= 44) { mark.style.fontSize = size + "px"; } else { mark.classList.remove("one"); mark.style.fontSize = ""; }
    };
    fit();
    addEventListener("resize", fit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  }

  paint(reduce ? 1.06 : 0, reduce ? 1 : 0);
  requestAnimationFrame(() => requestAnimationFrame(frame));   // after the first paint, so the opening arrivals are seen moving
})();
